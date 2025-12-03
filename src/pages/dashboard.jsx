import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import DashboardIcon from '@mui/icons-material/Dashboard';
import Layout from '@/components/Layout';

const StatCard = ({ title, icon, color }) => {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography color="textSecondary" gutterBottom variant="overline">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              Available
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              bgcolor: color,
              borderRadius: '50%',
              width: 56,
              height: 56,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default function Dashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (status === 'unauthenticated') {
    return null;
  }

  return (
    <Layout>
      <Container maxWidth="lg" sx={{ mt: { xs: 1, sm: 2 }, mb: { xs: 2, sm: 4 }, px: { xs: 1, sm: 3 } }}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Welcome back, {session?.user?.name}!
        </Typography>

        <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mt: 2 }}>
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Users Management"
              icon={<PeopleIcon sx={{ color: 'white', fontSize: 30 }} />}
              color="primary.main"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Products Management"
              icon={<ShoppingCartIcon sx={{ color: 'white', fontSize: 30 }} />}
              color="secondary.main"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Analytics"
              icon={<DashboardIcon sx={{ color: 'white', fontSize: 30 }} />}
              color="success.main"
            />
          </Grid>
        </Grid>

        <Paper sx={{ mt: 4, p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" gutterBottom>
            Quick Start
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Navigate using the sidebar to:
          </Typography>
          <Box component="ul" sx={{ mt: 2 }}>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              <strong>Users:</strong> View, search, and paginate through user data
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              <strong>Products:</strong> Browse products with filters, categories, and search
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Layout>
  );
}
