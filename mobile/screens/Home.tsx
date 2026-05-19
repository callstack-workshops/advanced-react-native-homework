import React, { useEffect, useRef, useState } from 'react';
import { Text, View, StyleSheet, Animated } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import FAB from '../components/Fab';
import Loader from '../components/Loader';
import { AddLotteryNavigationProp } from '../types';
import { colors } from '../colors';
import LotteryList from '../components/LotteryList';
import useLotteries from '../hooks/useLotteries';
import useAsyncStorage from '../hooks/useAsyncStorage';
import { LotteriesSortingContextProvider } from '../context/LotteriesSortingContext';
import { HomeHeader } from '../components/HomeHeader';

const HEADER_HEIGHT = 80;

const Home = () => {
  const [selectedLotteries, setSelectedLotteries] = useState<Array<string>>([]);
  const navigation = useNavigation<AddLotteryNavigationProp>();
  const lotteries = useLotteries();
  const isFocused = useIsFocused();
  const { storedData: registeredLotteries } = useAsyncStorage();
  const scrollY = useRef(new Animated.Value(0)).current;

  const headerHeight = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [HEADER_HEIGHT, 0],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT / 2],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const headerScale = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [1, 0.7],
    extrapolate: 'clamp',
  });

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: false },
  );

  useEffect(() => {
    if (isFocused) {
      lotteries.fetchLotteries();
      setSelectedLotteries([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);

  if (lotteries.loading) {
    return <Loader />;
  }

  const handleSelect = (lotteryId: string) => {
    setSelectedLotteries((lotteries) => {
      if (lotteries.includes(lotteryId)) {
        const index = lotteries.indexOf(lotteryId);
        return [...lotteries.slice(0, index), ...lotteries.slice(index + 1)];
      } else {
        return [...lotteries, lotteryId];
      }
    });
  };

  return (
    <LotteriesSortingContextProvider>
      <View style={styles.container}>
        <HomeHeader selectedLotteries={selectedLotteries} />
        <Animated.View
          style={[
            styles.title,
            {
              height: headerHeight,
              opacity: headerOpacity,
              overflow: 'hidden',
              transform: [{ scale: headerScale }],
            },
          ]}
        >
          <Text style={styles.titleText}>Lotteries</Text>
          <MaterialIcons name="casino" size={36} color="black" />
        </Animated.View>
        <LotteryList
          lotteries={lotteries.data}
          loading={lotteries.loading}
          onPress={handleSelect}
          selectedLotteries={selectedLotteries}
          registeredLotteries={registeredLotteries || []}
          onScroll={onScroll}
        />
        <FAB onPress={() => navigation.navigate('AddLottery')} />
      </View>
    </LotteriesSortingContextProvider>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    paddingTop: 30,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  titleText: {
    fontSize: 36,
    marginRight: 16,
  },
});
