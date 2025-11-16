import { clerkMiddleware, clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from "next/server";
const publicRoutes = ["/", "/api/webhook/register", "/sign-in", "/sign-up"];
export default clerkMiddleware(async (auth, req) => {
    const { userId } = await auth(); // this gives us the userId of the currently logged in person
    const pathname = req.nextUrl.pathname;


    if (!userId && !publicRoutes.includes(pathname) && !pathname.startsWith("/api")) {
        return NextResponse.redirect(new URL("/sign-in", req.url));
    }




    // admin checks
    if (pathname.startsWith("/admin")) {
        try {
            const clerk = await clerkClient()
            const user = await clerk.users.getUser(userId!);
            const role =
                (user.privateMetadata?.role as string | undefined) ??
                (user.publicMetadata?.role as string | undefined);
            if (role !== "admin") {
                return NextResponse.redirect(new URL("/dashboard", req.url));
            }
        } catch (err: any) {
            console.error("Error fetching clerk user:", err);
            return NextResponse.redirect(new URL("/error", req.url));
        }
    }
    // preventing the admin from accessing normal routes
    if (userId && !pathname.startsWith("/admin")) {
        try {
            const clerk = await clerkClient()
            const user = await clerk.users.getUser(userId!);
            const role =
                (user.privateMetadata?.role as string | undefined) ??
                (user.publicMetadata?.role as string | undefined);
            if (role === "admin") {
                return NextResponse.redirect(new URL("/admin/dashboard", req.url));
            }
        } catch (err: any) {
            console.error("Error fetching clerk user:", err);
            return NextResponse.redirect(new URL("/error", req.url));
        }
    }

    if (userId && publicRoutes.includes(pathname)) {
        try {
            const clerk = await clerkClient()
            const user = await clerk.users.getUser(userId!);
            const role =
                (user.privateMetadata?.role as string | undefined) ??
                (user.publicMetadata?.role as string | undefined);
            return NextResponse.redirect(
                new URL(
                    role === "admin" ? "/admin/dashboard" : "/dashboard",
                    req.url
                )
            );
        } catch (err: any) {
            console.error("Error fetching clerk user:", err);
            return NextResponse.redirect(new URL("/error", req.url));
        }
    }

    // normal flow
    return NextResponse.next()
})


















export const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Always run for API routes
        '/(api|trpc)(.*)',
    ],
}