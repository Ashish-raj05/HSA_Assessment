import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import {
  Container,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Button,
  Grid,
  Avatar,
  Divider,
  Card,
  CardContent,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import WorkIcon from '@mui/icons-material/Work';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CakeIcon from '@mui/icons-material/Cake';
import Layout from '@/components/Layout';
import useUsersStore from '@/store/usersStore';

const InfoItem = ({ icon, label, value }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
    <Box sx={{ mr: 2, color: 'primary.main' }}>{icon}</Box>
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value || 'N/A'}</Typography>
    </Box>
  </Box>
);

export default function UserDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();
  const { fetchUserById } = useUsersStore();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (id && status === 'authenticated') {
      loadUser();
    }
  }, [id, status]);

  const loadUser = async () => {
    setLoading(true);
    const userData = await fetchUserById(id);
    setUser(userData);
    setLoading(false);
  };

  const handleBack = () => {
    router.push('/users');
  };

  if (status === 'loading' || loading) {
    return (
      <Layout>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '60vh',
          }}
        >
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  if (status === 'unauthenticated' || !user) {
    return null;
  }

  return (
    <Layout>
      <Container maxWidth="lg" sx={{ mt: { xs: 1, sm: 2 }, mb: { xs: 2, sm: 4 }, px: { xs: 1, sm: 3 } }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{ mb: 3 }}
        >
          Back to Users
        </Button>

        <Paper sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              mb: 4,
              flexDirection: { xs: 'column', sm: 'row' },
              textAlign: { xs: 'center', sm: 'left' },
            }}
          >
            <Avatar
              src={user.image}
              alt={`${user.firstName} ${user.lastName}`}
              sx={{ width: 100, height: 100, mr: { sm: 3 }, mb: { xs: 2, sm: 0 } }}
            >
              <PersonIcon sx={{ fontSize: 60 }} />
            </Avatar>
            <Box>
              <Typography variant="h4" gutterBottom>
                {user.firstName} {user.lastName}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {user.email}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Age: {user.age} • Gender: {user.gender}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={{ xs: 2, sm: 3 }}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Contact Information
                  </Typography>
                  <InfoItem icon={<EmailIcon />} label="Email" value={user.email} />
                  <InfoItem icon={<PhoneIcon />} label="Phone" value={user.phone} />
                  <InfoItem
                    icon={<CakeIcon />}
                    label="Birth Date"
                    value={user.birthDate}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Address
                  </Typography>
                  <InfoItem
                    icon={<LocationOnIcon />}
                    label="Address"
                    value={user.address?.address}
                  />
                  <InfoItem
                    icon={<LocationOnIcon />}
                    label="City"
                    value={user.address?.city}
                  />
                  <InfoItem
                    icon={<LocationOnIcon />}
                    label="State"
                    value={user.address?.state}
                  />
                  <InfoItem
                    icon={<LocationOnIcon />}
                    label="Postal Code"
                    value={user.address?.postalCode}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Professional Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <InfoItem
                        icon={<WorkIcon />}
                        label="Company"
                        value={user.company?.name}
                      />
                      <InfoItem
                        icon={<WorkIcon />}
                        label="Department"
                        value={user.company?.department}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <InfoItem
                        icon={<WorkIcon />}
                        label="Title"
                        value={user.company?.title}
                      />
                      <InfoItem
                        icon={<LocationOnIcon />}
                        label="Company Address"
                        value={user.company?.address?.address}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {user.university && (
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Education
                    </Typography>
                    <Typography variant="body1">{user.university}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </Paper>
      </Container>
    </Layout>
  );
}
