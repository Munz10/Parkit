import React, {useEffect} from 'react';
import axios from "axios";
import {API_BASE_URL} from '../../config/api';
import {
  SafeAreaView,
  View,
  StatusBar,
  Text,
  TextInput,
  FlatList,
  Dimensions,
  TouchableOpacity,
  StyleSheet,
  Image,
  Pressable,
  ScrollView,
} from 'react-native';
import COLORS from '../../consts/colors';
const {width} = Dimensions.get('screen');
import houses from '../../consts/houses';

// Used for locations in the database that have no entry in houses.js
const defaultHouse = {image: require('../../../assets/images/Parkit_Logo.png')};

const HomeScreen = ({navigation}) => {

  const [parkingList, setParkingList] = React.useState(undefined); // React Hook API
  const [loadFailed, setLoadFailed] = React.useState(false);
  const fetchParkingList = async () => {
    setLoadFailed(false);
    try {
      const res = await axios.get(`${API_BASE_URL}/parkings`, {timeout: 10000});
      setParkingList(res.data);
    } catch (error) {
      console.log('Could not load parkings:', error.message);
      setLoadFailed(true);
    }
  };

  useEffect(() => {
    fetchParkingList();
  }, []);

  const categoryList = ['Popular', ''];

  const ListCategories = () => {
    const [selectedCategoryIndex, setSelectedCategoryIndex] = React.useState(0);
    return (
      <View style={style.categoryListContainer}>
        {categoryList.map((category, index) => (
          <Pressable
            key={index}
            onPress={() => setSelectedCategoryIndex(index)}>
            <Text
              style={[
                style.categoryListText,
                index == selectedCategoryIndex && style.activeCategoryListText,
              ]}>
              {category}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  };

  const ListOptions = () => {

    if (loadFailed) {
      return (
        <Pressable style={{padding: 20}} onPress={fetchParkingList}>
          <Text>Could not load parking locations. Tap to retry.</Text>
        </Pressable>
      );
    }
    if (parkingList === undefined) {
      return (
        <View><Text>Loading...</Text></View>
      );
    }
    return (
      <View style={style.optionListsContainer}>
        {parkingList.map((option, index) => (
          <View style={style.optionsCard} key={index}>
            {/* House image */}
            <Image source={(houses[option.name] || defaultHouse).image} style={style.optionsCardImage} />

            {/* Option title */}
            <Text style={{marginTop: 10, fontSize: 18, fontWeight: 'bold'}}>
              {option.title}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const Card = ({item}) => {
    const house = houses[item.name] || defaultHouse;
    const arr = {...house, ...item}
    return (
      <Pressable
        activeOpacity={0.8}
        onPress={() => navigation.navigate('DetailsScreen', arr)}>
        <View style={style.card}>
          {/* House image */}
          <Image source={house.image} style={style.cardImage} />
          <View style={{marginTop: 10}}>
            {/* Title and price container */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 10,
              }}>
              <Text style={{fontSize: 16, fontWeight: 'bold'}}>
                {house.title || item.title}
              </Text>
            
            </View>

            {/* Location text */}

            <Text style={{color: COLORS.grey, fontSize: 14, marginTop: 5}}>
              {house.location}
            </Text>

            {/* Facilities container */}
            <View style={{marginTop: 10, flexDirection: 'row'}}>
              <View style={style.facility}>
              
              </View>
              <View style={style.facility}>
                
              </View>
              <View style={style.facility}>
              
              </View>
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{backgroundColor: COLORS.white, flex: 1}}>
      {/* Customise status bar */}
      <StatusBar
        translucent={false}
        backgroundColor={COLORS.white}
        barStyle="dark-content"
      />
      {/* Header container */}
      <View style={style.header}>
        <View>
          <Text style={{color: COLORS.grey}}>Location</Text>
          <Text style={{color: COLORS.dark, fontSize: 20, fontWeight: 'bold'}}>
            Colombo
          </Text>
        </View>
        <Pressable onPress={() => navigation.navigate('AccountScreen')}>
            <Image
          style={style.profileImage}
          source={require('../../assets/person.jpg')}
        />
        </Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Input and sort button container */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
          }}>
          <View style={style.searchInputContainer}>
            <View style={style.headerBtn}>              
              <TouchableOpacity>
                  <Image
                        source={require('../../assets/search.png')}
                        style={style.search}
                      />
              </TouchableOpacity>
              </View>
            <TextInput style={{paddingLeft: 20 }} placeholder="Search address, city, location" />
          </View>
        </View>

        {/* Render list options */}
        <ListOptions />

        {/* Render categories */}
        <ListCategories />

        {/* Render Card */}
        {parkingList !== undefined &&
        <FlatList
          snapToInterval={width - 20}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingLeft: 20, paddingVertical: 20}}
          horizontal
          data={parkingList}
          renderItem={({item}) => <Card item={item} />}
        />
        }
      </ScrollView>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  header: {
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  profileImage: {
    height: 50,
    width: 60,
    borderRadius: 25,
  },
  searchInputContainer: {
    height: 50,
    backgroundColor: COLORS.light,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  sortBtn: {
    backgroundColor: COLORS.dark,
    height: 50,
    width: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  search: {
    resizeMode: 'contain',
    width: 30,
    height: 30,
    left: 0,
    bottom: 1
  },
  optionsCard: {
    height: 210,
    width: width / 2 - 25,
    elevation: 15,
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingTop: 10,
    paddingHorizontal: 10,
  },
  optionsCardImage: {
    height: 140,
    borderRadius: 10,
    width: '100%',
  },
  optionListsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  categoryListText: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingBottom: 5,
    color: COLORS.grey,
  },
  activeCategoryListText: {
    color: COLORS.dark,
    borderBottomWidth: 1,
    paddingBottom: 5,
  },
  categoryListContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40,
    paddingHorizontal: 40,
  },
  card: {
    height: 230,
    backgroundColor: COLORS.white,
    elevation: 10,
    width: width - 40,
    marginRight: 20,
    padding: 15,
    borderRadius: 20,
  },
  cardImage: {
    width: '100%',
    height: 120,
    borderRadius: 15,
  },
  facility: {flexDirection: 'row', marginRight: 15},
  facilityText: {marginLeft: 5, color: COLORS.grey},
});
export default HomeScreen;
