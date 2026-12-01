import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { credentials } from "@/lib/accounts";

export const { auth, handlers, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers: [Credentials({
    credentials: { email: {}, password: {} },
    async authorize(input) {
      const parsed = credentials(input.email, input.password);
      if (!parsed) return null;

      const user = await prisma.user.findUnique({ where: { email: parsed.email } });
      const hash = user?.passwordHash ?? "$2b$12$C6UzMDM.H6dfI/f/IKcEe.yrLkZNV8v/79Ma1kVKbvN5UeYVFXF9W";
      if (!(await compare(parsed.password, hash)) || !user) return null;
      return { id: user.id, email: user.email, name: user.name, role: user.role };
    },
  })],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.role = token.role === "ADMIN" ? "ADMIN" : "USER";
      return session;
    },
  },
});
