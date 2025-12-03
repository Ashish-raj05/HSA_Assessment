import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          console.log('Attempting login with:', credentials.username);
          
          const response = await fetch('https://dummyjson.com/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: credentials.username,
              password: credentials.password,
              expiresInMins: 60,
            }),
          });

          const user = await response.json();
          
          console.log('API Response status:', response.status);
          console.log('API Response data:', user);

          // Check if login was successful (DummyJSON returns `accessToken`)
          if (response.ok && user && user.accessToken) {
            console.log('Login successful for user:', user.username);
            return {
              id: user.id.toString(),
              email: user.email,
              name: `${user.firstName} ${user.lastName}`,
              accessToken: user.accessToken,
              image: user.image,
            };
          }

          // If login failed, return null
          console.log('Login failed - invalid credentials or missing accessToken');
          return null;
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // user.accessToken comes from the authorize() return above
        token.accessToken = user.accessToken;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.accessToken = token.accessToken;
        session.user.id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: true, // Enable debug mode
};

export default NextAuth(authOptions);
