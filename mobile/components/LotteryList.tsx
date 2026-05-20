import React, { useState, useMemo } from 'react';
import {
  Animated,
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Lottery, LotteryDetailsNavigationProp } from '../types';
import { colors } from '../colors';
import {
  LotteryListSortingOptions,
  useLotteriesSortingContext,
} from '../context/SortingContext';
import { normalizePrize } from '../helpers';
import SearchInput from './SearchInput';

type AnimatedValue =
  | Animated.Value
  | Animated.AnimatedInterpolation<string | number>;

type Props = {
  lotteries: Lottery[];
  loading: boolean;
  onPress: (id: string) => void;
  selectedLotteries: Array<string>;
  registeredLotteries: Array<string>;
  registered?: boolean;
  scrollHandler: (...args: any[]) => void;
  headerHeight: AnimatedValue;
  headerOpacity: AnimatedValue;
  headerScale: AnimatedValue;
};

const LotteryList = ({
  lotteries,
  loading,
  onPress,
  selectedLotteries,
  registeredLotteries,
  scrollHandler,
  headerHeight,
  headerOpacity,
  headerScale,
}: Props) => {
  const [filter, setFilter] = useState('');
  const { width } = useWindowDimensions();
  const navigation = useNavigation<LotteryDetailsNavigationProp>();
  const { selectedSorting } = useLotteriesSortingContext();

  const filteredLotteries = useMemo(() => {
    const sortedLotteries = lotteries
      ?.filter((lottery) => lottery.name.includes(filter))
      .sort((a, b) => {
        const prizeNumberA = normalizePrize(a.prize);
        const prizeNumberB = normalizePrize(b.prize);

        return selectedSorting === LotteryListSortingOptions.Ascending
          ? prizeNumberA - prizeNumberB
          : prizeNumberB - prizeNumberA;
      });
    return sortedLotteries;
  }, [filter, lotteries, selectedSorting]);

  const renderItem = ({ item }: { item: Lottery }) => {
    const isDisabled = item.status === 'finished';
    const selected = selectedLotteries?.includes(item.id);
    const background = isDisabled ? colors.grey : colors.secondary;
    const registered = registeredLotteries?.includes(item.id);
    return (
      <Pressable
        accessibilityRole="button"
        style={[
          styles.container,
          {
            backgroundColor: registered ? colors.lightBlue : background,
            borderColor: selected ? colors.buttonSecondary : colors.borderColor,
          },
        ]}
        onPress={() => onPress(item.id)}
        disabled={isDisabled || registered}
      >
        <View style={styles.iconsContainer}>
          {item.status === 'running' && (
            <AntDesign name="sync" size={24} color="black" />
          )}
          {item.status == 'finished' && (
            <MaterialIcons name="done" size={24} color="black" />
          )}
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => navigation.navigate('LotteryDetails', { id: item.id })}
        >
          <Text style={styles.name}>{item.name}</Text>
        </TouchableOpacity>
        <Text style={styles.prize}>{item.prize}</Text>
        <Text style={styles.id}>{item.id}</Text>
      </Pressable>
    );
  };

  const renderHeader = () => (
    <>
      <Animated.View
        style={[
          styles.title,
          {
            height: headerHeight,
            opacity: headerOpacity,
            transform: [{ scale: headerScale }],
          },
        ]}
      >
        <Text style={styles.titleText}>Lotteries</Text>
        <MaterialIcons name="casino" size={36} color="black" />
      </Animated.View>
      <SearchInput value={filter} onSearch={(val) => setFilter(val)} />
    </>
  );

  if (lotteries.length === 0 && !loading) {
    return (
      <>
        {renderHeader()}
        <View style={styles.wrapper}>
          <MaterialIcons
            name="sentiment-very-dissatisfied"
            size={24}
            color="black"
          />
          <Text style={styles.text}>There are no lotteries currently</Text>
        </View>
      </>
    );
  }

  if (lotteries.length !== 0 && filteredLotteries?.length === 0) {
    return (
      <>
        {renderHeader()}
        <Text style={styles.text}> No search results for `{filter}`</Text>
      </>
    );
  }

  return (
    <FlatList
      data={filteredLotteries}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      style={{ width: width - 24 }}
      ListHeaderComponent={renderHeader}
      onScroll={scrollHandler}
      scrollEventThrottle={16}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    borderRadius: 4,
    padding: 16,
    borderWidth: 1,
  },
  iconsContainer: {
    alignSelf: 'flex-end',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  prize: {
    fontSize: 16,
    marginBottom: 8,
  },
  id: {
    fontSize: 16,
  },
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 24,
    marginTop: 16,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  titleText: {
    fontSize: 36,
    marginRight: 16,
  },
});

export default LotteryList;
