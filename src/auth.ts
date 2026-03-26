import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';

const googleClientId = process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET;

const providers = [
  ...(googleClientId && googleClientSecret
    ? [
        Google({
          clientId: googleClientId,
          clientSecret: googleClientSecret,
          allowDangerousEmailAccountLinking: true,
        }),
      ]
    : []),
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    ...providers,
    Credentials({
      name: 'Email',
      credentials: {
        email: { label: 'Correo', type: 'email' },
        name:  { label: 'Nombre', type: 'text'  },
      },
      async authorize(credentials) {
        const email = (credentials?.email as string | undefined)?.trim().toLowerCase();
        if (!email || !email.includes('@')) return null;
        const name =
          ((credentials?.name as string | undefined) || '').trim() ||
          email.split('@')[0].replace(/[._-]/g, ' ');
        const initials = name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
        return {
          id:    email,
          email,
          name,
          image: `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=6366f1&color=fff&size=128`,
        };
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    session({ session, token }) {
      if (token?.email) {
        session.user.id    = token.email as string;
        session.user.email = token.email as string;
        session.user.name  = (token.name  as string) || '';
        session.user.image = (token.picture as string) || '';
      }
      return session;
    },
    jwt({ token, user }) {
      if (user) {
        token.email   = user.email;
        token.name    = user.name;
        token.picture = user.image;
      }
      return token;
    },
  },
  pages: { signIn: '/' },
  trustHost: true,
});
