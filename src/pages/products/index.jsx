import { useEffect, useState, useCallback, useMemo, memo } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  CircularProgress,
  TextField,
  InputAdornment,
  Button,
  Pagination,
  Rating,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FilterListIcon from '@mui/icons-material/FilterList';
import Layout from '@/components/Layout';
import useProductsStore from '@/store/productsStore';

// Memoized ProductCard component for better performance
const ProductCard = memo(({ product, onView }) => {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 6,
        },
      }}
    >
      <CardMedia
        component="img"
        height="200"
        image={product.thumbnail}
        alt={product.title}
        sx={{ objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h6" component="h2" noWrap>
          {product.title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {product.description}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Rating value={product.rating} precision={0.1} size="small" readOnly />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            ({product.rating})
          </Typography>
        </Box>
        <Chip
          label={product.category}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ mb: 1 }}
        />
        <Typography variant="h6" color="primary.main" sx={{ mt: 1 }}>
          ${product.price}
        </Typography>
        {product.discountPercentage > 0 && (
          <Chip
            label={`-${product.discountPercentage}%`}
            size="small"
            color="error"
            sx={{ ml: 1 }}
          />
        )}
      </CardContent>
      <CardActions>
        <Button
          size="small"
          startIcon={<VisibilityIcon />}
          onClick={() => onView(product.id)}
          fullWidth
          variant="outlined"
        >
          View Details
        </Button>
      </CardActions>
    </Card>
  );
});

ProductCard.displayName = 'ProductCard';

export default function Products() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const {
    products,
    totalProducts,
    isLoading,
    currentPage,
    limit,
    searchQuery,
    selectedCategory,
    categories,
    fetchProducts,
    searchProducts,
    fetchProductsByCategory,
    fetchCategories,
    setCurrentPage,
    clearFilters,
  } = useProductsStore();

  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [localCategory, setLocalCategory] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchProducts(0, limit);
      fetchCategories();
    }
  }, [status, fetchProducts, fetchCategories, limit]);

  // Debounced search handler
  const handleSearch = useCallback(
    (query) => {
      if (query.trim() === '') {
        setLocalCategory('');
        fetchProducts(0, limit);
      } else {
        searchProducts(query);
      }
    },
    [fetchProducts, searchProducts, limit]
  );

  // Handle search input change
  const handleSearchChange = useCallback(
    (e) => {
      const value = e.target.value;
      setLocalSearchQuery(value);

      const timeoutId = setTimeout(() => {
        handleSearch(value);
      }, 500);

      return () => clearTimeout(timeoutId);
    },
    [handleSearch]
  );

  // Handle category filter change
  const handleCategoryChange = useCallback(
    (e) => {
      const value = e.target.value;
      setLocalCategory(value);
      setLocalSearchQuery('');

      if (value === '') {
        fetchProducts(0, limit);
      } else {
        fetchProductsByCategory(value);
      }
    },
    [fetchProducts, fetchProductsByCategory, limit]
  );

  // Handle clear filters
  const handleClearFilters = useCallback(() => {
    setLocalSearchQuery('');
    setLocalCategory('');
    clearFilters();
  }, [clearFilters]);

  // Handle page change
  const handlePageChange = useCallback(
    (event, value) => {
      const newPage = value - 1;
      setCurrentPage(newPage);
      const skip = newPage * limit;
      
      if (localCategory) {
        // If category is selected, we can't use pagination (API limitation)
        return;
      }
      
      fetchProducts(skip, limit);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setCurrentPage, limit, fetchProducts, localCategory]
  );

  // Navigate to product detail page
  const handleViewProduct = useCallback(
    (productId) => {
      router.push(`/products/${productId}`);
    },
    [router]
  );

  // Memoize total pages calculation
  const totalPages = useMemo(() => {
    return Math.ceil(totalProducts / limit);
  }, [totalProducts, limit]);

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
          Products Management
        </Typography>

        {/* Filters Section */}
        <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 3 }}>
          <Grid container spacing={{ xs: 1.5, sm: 2 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search products..."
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
            </Grid>
            <Grid item xs={12} sm={8} md={4}>
              <FormControl fullWidth>
                <InputLabel id="category-select-label">Category</InputLabel>
                <Select
                  labelId="category-select-label"
                  id="category-select"
                  value={localCategory}
                  label="Category"
                  onChange={handleCategoryChange}
                >
                  <MenuItem value="">
                    <em>All Categories</em>
                  </MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.slug} value={category.slug}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterListIcon />}
                onClick={handleClearFilters}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Products Grid */}
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : products.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No products found
            </Typography>
          </Paper>
        ) : (
          <>
            <Grid container spacing={{ xs: 2, sm: 3 }}>
              {products.map((product) => (
                <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
                  <ProductCard product={product} onView={handleViewProduct} />
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={currentPage + 1}
                onChange={handlePageChange}
                color="primary"
                size="large"
                disabled={localCategory !== '' || localSearchQuery !== ''}
              />
            </Box>
          </>
        )}
      </Container>
    </Layout>
  );
}
