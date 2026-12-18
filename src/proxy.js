import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  if (token && pathname === '/signin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  const publicPaths = ['/home', '/signin', '/signup', '/verify-email', '/register', '/about', '/f/', '/api'];
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  const protectedPaths = ['/playground', '/dashboard', '/getting-started', '/forms', '/analytics', '/settings', '/builder'];
  if (protectedPaths.some((path) => pathname.startsWith(path)) && !token) {
    const signInUrl = new URL('/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}
