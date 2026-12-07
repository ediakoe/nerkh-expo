import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, SafeAreaView, ActivityIndicator } from 'react-native';

const symbols = [
  { id: 'tether', name: 'تتر', symbol: 'USDT', featured: true },
  { id: 'usd', name: 'دلار آمریکا', symbol: 'USD', featured: true },
  { id: 'euro', name: 'یورو', symbol: 'EUR' },
  { id: 'gbp', name: 'پوند انگلیس', symbol: 'GBP' },
  { id: 'aed', name: 'درهم امارات', symbol: 'AED' },
  { id: 'try', name: 'لیر ترکیه', symbol: 'TRY' },
  { id: 'cny', name: 'یوان چین', symbol: 'CNY' },
  { id: 'bitcoin', name: 'بیت‌کوین', symbol: 'BTC' },
];

export default function App() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRates = async () => {
    try {
      const results = await Promise.all(
        symbols.map(async (s) => {
          const res = await fetch(`https://api.priceto.day/v1/latest/irr/${s.id}`);
          const data = await res.json();
          const price = data.success && data.price ? Math.round(data.price / 10) : null;
          return { ...s, price };
        })
      );
      setRates(results.filter(r => r.price));
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const featured = rates.filter(r => r.featured);
  const others = rates.filter(r => !r.featured);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#30d158" />
        <Text style={styles.loadingText}>در حال دریافت قیمت‌ها...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchRates(); }} tintColor="#30d158" />}
      >
        <Text style={styles.title}>نرخ ارز</Text>

        <View style={styles.featured}>
          {featured.map(r => (
            <View key={r.id} style={styles.card}>
              <Text style={styles.cardSymbol}>{r.symbol}</Text>
              <Text style={styles.cardName}>{r.name}</Text>
              <Text style={styles.cardPrice}>{r.price.toLocaleString('fa-IR')}</Text>
              <Text style={styles.unit}>تومان</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>سایر ارزها</Text>
        {others.map(r => (
          <View key={r.id} style={styles.row}>
            <View>
              <Text style={styles.rowName}>{r.name}</Text>
              <Text style={styles.rowSymbol}>{r.symbol}</Text>
            </View>
            <Text style={styles.rowPrice}>{r.price.toLocaleString('fa-IR')} تومان</Text>
          </View>
        ))}

        <Text style={styles.footer}>قیمت‌ها بازار آزاد تهران</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f0f' },
  center: { flex: 1, backgroundColor: '#0f0f0f', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#aaa', marginTop: 12 },
  title: { color: '#fff', fontSize: 24, fontWeight: '700', textAlign: 'center', marginVertical: 16 },
  featured: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 20 },
  card: { backgroundColor: '#1c1c1e', borderRadius: 20, padding: 16, width: '48%', alignItems: 'flex-end' },
  cardSymbol: { color: '#aaa', fontSize: 13 },
  cardName: { color: '#fff', fontSize: 15, fontWeight: '600', marginVertical: 6 },
  cardPrice: { color: '#30d158', fontSize: 26, fontWeight: '800' },
  unit: { color: '#666', fontSize: 12, marginTop: 4 },
  section: { color: '#fff', fontSize: 16, fontWeight: '600', marginHorizontal: 16, marginBottom: 10 },
  row: { backgroundColor: '#1c1c1e', borderRadius: 14, marginHorizontal: 16, marginBottom: 8, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowName: { color: '#fff', fontSize: 15 },
  rowSymbol: { color: '#666', fontSize: 12 },
  rowPrice: { color: '#30d158', fontSize: 16, fontWeight: '600' },
  footer: { color: '#555', textAlign: 'center', marginVertical: 24, fontSize: 12 },
});