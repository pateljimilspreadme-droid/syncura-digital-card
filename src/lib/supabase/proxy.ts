import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";

const ADMIN_ROOT = "/admin";
const ADMIN_LOGIN = "/admin/login";

export async function updateSessionAndGuardAdmin(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname === ADMIN_ROOT || pathname.startsWith(`${ADMIN_ROOT}/`);
  const isLoginRoute = pathname === ADMIN_LOGIN;

  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    if (isAdminRoute && !isLoginRoute) {
      const url = request.nextUrl.clone();
      url.pathname = ADMIN_LOGIN;
      url.searchParams.set("error", "config");
      return NextResponse.redirect(url);
    }
    return response;
  }

  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = getPublicEnv();

  const supabase = createServerClient(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isAdminRoute) {
    return response;
  }

  if (!user) {
    if (isLoginRoute) {
      return response;
    }
    const url = request.nextUrl.clone();
    url.pathname = ADMIN_LOGIN;
    return NextResponse.redirect(url);
  }

  // Verify the authenticated user is an active admin (enforced via RLS + is_active_admin())
  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("id, is_active")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  const isActiveAdmin = !adminError && Boolean(adminRecord);

  if (!isActiveAdmin) {
    if (isLoginRoute) {
      return response;
    }
    const url = request.nextUrl.clone();
    url.pathname = ADMIN_LOGIN;
    url.searchParams.set("error", "unauthorized");
    return NextResponse.redirect(url);
  }

  if (isLoginRoute) {
    const url = request.nextUrl.clone();
    url.pathname = ADMIN_ROOT;
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}
