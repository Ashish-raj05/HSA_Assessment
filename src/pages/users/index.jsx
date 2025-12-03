import { useEffect, useState, useCallback, useMemo, memo } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Box,
  Typography,
  CircularProgress,
  IconButton,
  Chip,
  InputAdornment,
  useMediaQuery,
  useTheme,
  Card,
  CardContent,
  Grid,
  Avatar,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PersonIcon from '@mui/icons-material/Person';
import Layout from '@/components/Layout';
import useUsersStore from '@/store/usersStore';

// Memoized UserCard component for mobile view
const UserCard = memo(({ user, onView }) => {
  return (
    <Card 
      sx={{ 
        mb: 2,
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: 4,
          transform: 'translateY(-2px)',
        },
      }}
      onClick={() => onView(user.id)}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
            <PersonIcon />
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6">
              {user.firstName} {user.lastName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user.email}
            </Typography>
          </Box>
        </Box>
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Typography variant="caption" color="text.secondary">
              Gender
            </Typography>
            <Typography variant="body2">{user.gender}</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="caption" color="text.secondary">
              Phone
            </Typography>
            <Typography variant="body2">{user.phone}</Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary">
              Company
            </Typography>
            <Typography variant="body2">{user.company?.name || 'N/A'}</Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
});

UserCard.displayName = 'UserCard';

// Memoized TableRow component
const UserTableRow = memo(({ user, onView }) => {
  return (
    <TableRow hover>
      <TableCell>
        {user.firstName} {user.lastName}
      </TableCell>
      <TableCell>{user.email}</TableCell>
      <TableCell>
        <Chip
          label={user.gender}
          size="small"
          color={user.gender === 'male' ? 'primary' : 'secondary'}
        />
      </TableCell>
      <TableCell>{user.phone}</TableCell>
      <TableCell>{user.company?.name || 'N/A'}</TableCell>
      <TableCell>
        <IconButton
          color="primary"
          size="small"
          onClick={() => onView(user.id)}
          aria-label="view user details"
        >
          <VisibilityIcon />
        </IconButton>
      </TableCell>
    </TableRow>
  );
});

UserTableRow.displayName = 'UserTableRow';

export default function Users() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const {
    users,
    totalUsers,
    isLoading,
    currentPage,
    limit,
    searchQuery,
    fetchUsers,
    searchUsers,
    setCurrentPage,
  } = useUsersStore();

  const [localSearchQuery, setLocalSearchQuery] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchUsers(0, limit);
    }
  }, [status, fetchUsers, limit]);

  // Debounced search with useCallback for optimization
  const handleSearch = useCallback((query) => {
    if (query.trim() === '') {
      fetchUsers(0, limit);
    } else {
      searchUsers(query);
    }
  }, [fetchUsers, searchUsers, limit]);

  // Handle search input change
  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    setLocalSearchQuery(value);
    
    // Simple debounce - search after user stops typing
    const timeoutId = setTimeout(() => {
      handleSearch(value);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [handleSearch]);

  // Handle page change
  const handleChangePage = useCallback((event, newPage) => {
    setCurrentPage(newPage);
    const skip = newPage * limit;
    fetchUsers(skip, limit);
  }, [setCurrentPage, limit, fetchUsers]);

  // Handle rows per page change
  const handleChangeRowsPerPage = useCallback((event) => {
    const newLimit = parseInt(event.target.value, 10);
    fetchUsers(0, newLimit);
    setCurrentPage(0);
  }, [fetchUsers, setCurrentPage]);

  // Navigate to user detail page
  const handleViewUser = useCallback((userId) => {
    router.push(`/users/${userId}`);
  }, [router]);

  // Memoize user rows to prevent unnecessary re-renders
  const userRows = useMemo(() => {
    return users.map((user) => (
      <UserTableRow key={user.id} user={user} onView={handleViewUser} />
    ));
  }, [users, handleViewUser]);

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
          Users Management
        </Typography>

        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search users by name, email, or phone..."
            value={localSearchQuery}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : users.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No users found
            </Typography>
          </Paper>
        ) : isMobile ? (
          // Mobile Card View
          <Box>
            {users.map((user) => (
              <UserCard key={user.id} user={user} onView={handleViewUser} />
            ))}
            <TablePagination
              component="div"
              count={totalUsers}
              page={currentPage}
              onPageChange={handleChangePage}
              rowsPerPage={limit}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </Box>
        ) : (
          // Desktop Table View
          <Paper sx={{ width: '100%', overflowX: 'auto' }}>
            <TableContainer>
              <Table sx={{ minWidth: { xs: 300, sm: 650 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Name</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Email</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Gender</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Phone</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Company</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Actions</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>{userRows}</TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={totalUsers}
              page={currentPage}
              onPageChange={handleChangePage}
              rowsPerPage={limit}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </Paper>
        )}
      </Container>
    </Layout>
  );
}
