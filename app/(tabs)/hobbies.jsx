import { router } from 'expo-router';
import { Calendar, Clock, Filter, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Chip,
  Divider,
  FAB,
  Menu,
  Paragraph,
  Searchbar,
  Snackbar,
  Text,
  Title,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHobbies } from '../../lib/hooks/useHobbies';

/* 🎨 STANDARD NEUTRAL THEME */
const COLORS = {
  background: '#F5F5F5',
  card: '#FFFFFF',
  primary: '#2563EB',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  danger: '#DC2626',
};

export default function HobbiesScreen() {
  const { hobbies = [], loading, fetchHobbies, deleteHobby } = useHobbies();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const categories = ['All', ...new Set(
    hobbies.map(h => h?.category || 'Uncategorized')
  )];

  const filteredHobbies = hobbies
    .filter(hobby => {
      if (!hobby) return false;
      const name = String(hobby.name || '').toLowerCase();
      const category = String(hobby.category || '').toLowerCase();
      const term = searchQuery.toLowerCase();
      return (
        (name.includes(term) || category.includes(term)) &&
        (selectedCategory === 'All' || hobby.category === selectedCategory)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'duration') return (b.duration || 0) - (a.duration || 0);
      if (sortBy === 'name') return String(a.name).localeCompare(String(b.name));
      return new Date(b.date || 0) - new Date(a.date || 0);
    });

  const formatDuration = m =>
    m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60 || ''}`;

  const formatDate = d =>
    new Date(d).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHobbies();
    setRefreshing(false);
  };

  const handleDelete = (id, name) => {
    Alert.alert(
      'Delete Hobby',
      `Delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const res = await deleteHobby(id);
            setSnackbarMessage(
              res?.success ? 'Hobby deleted' : 'Delete failed'
            );
            setSnackbarVisible(true);
          },
        },
      ]
    );
  };

  const renderHobby = hobby => (
    <Card key={hobby.$id} style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Title style={styles.hobbyTitle}>{hobby.name}</Title>
            <Chip style={styles.categoryChip}>
              {hobby.category || 'Uncategorized'}
            </Chip>
          </View>
          <Button
            onPress={() => handleDelete(hobby.$id, hobby.name)}
            icon={() => <Trash2 size={16} color={COLORS.danger} />}
            textColor={COLORS.danger}
          />
        </View>

        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Clock size={16} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>
              {formatDuration(hobby.duration)}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Calendar size={16} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>
              {formatDate(hobby.date)}
            </Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading && hobbies.length === 0) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading hobbies…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.headerTitle}>My Hobbies</Title>
        <Paragraph style={styles.headerSubtitle}>
          {hobbies.length} hobbies tracked
        </Paragraph>
      </View>

      <View style={styles.searchRow}>
        <Searchbar
          placeholder="Search hobbies"
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchbar}
        />
        <Menu
          visible={filterVisible}
          onDismiss={() => setFilterVisible(false)}
          anchor={
            <Button
              mode="outlined"
              onPress={() => setFilterVisible(true)}
              icon={() => <Filter size={16} />}
            >
              Filter
            </Button>
          }
        >
          {['date', 'duration', 'name'].map(type => (
            <Menu.Item
              key={type}
              title={`Sort by ${type}`}
              onPress={() => {
                setSortBy(type);
                setFilterVisible(false);
              }}
            />
          ))}
          <Divider />
          {categories.map(cat => (
            <Menu.Item
              key={cat}
              title={cat}
              onPress={() => {
                setSelectedCategory(cat);
                setFilterVisible(false);
              }}
            />
          ))}
        </Menu>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredHobbies.length ? (
          filteredHobbies.map(renderHobby)
        ) : (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Title>No hobbies found</Title>
              <Paragraph>
                Start adding hobbies to track your progress.
              </Paragraph>
              <Button
                mode="contained"
                onPress={() => router.push('/(tabs)/add')}
                style={{ marginTop: 16 }}
              >
                Add Hobby
              </Button>
            </Card.Content>
          </Card>
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/(tabs)/add')}
      />

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
      >
        {snackbarMessage}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12 },
  header: { padding: 16 },
  headerTitle: { fontSize: 26, fontWeight: 'bold' },
  headerSubtitle: { color: COLORS.textSecondary },
  searchRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  searchbar: { flex: 1 },
  card: { margin: 16, marginBottom: 0 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  hobbyTitle: { fontSize: 18 },
  categoryChip: { alignSelf: 'flex-start', marginTop: 6 },
  details: { flexDirection: 'row', gap: 20, marginTop: 12 },
  detailItem: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  detailText: { color: COLORS.textSecondary },
  emptyCard: { margin: 32 },
  emptyContent: { alignItems: 'center' },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.primary,
  },
});
