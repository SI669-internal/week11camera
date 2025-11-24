
import { StyleSheet, Text, View, Image, TouchableOpacity, Button } from 'react-native';
import { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from 
    '@react-navigation/native-stack';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';

function MainScreen() {
  return (
    <View style={styles.container}>
      <Text> Main Screen </Text>
    </View>
  );
}

function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [picture, setPicture] = useState();

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="grant permission" />
      </View>
    );
  }

  let theCamera = undefined;

  if (picture) {
    return (
      <View style={styles.cameraContainer}>
        <Image 
          style={styles.logo}
          source={{uri: picture}} 
        />
        <TouchableOpacity 
          style={styles.cameraControls}
          onPress={async ()=>{
            setPicture(null);
          }}
        >
          <Text style={styles.snapText}>Reset!</Text>
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={styles.camera}
        ratio='4:3'
        pictureSize='Medium'
        ref={ref => theCamera = ref}
      />
      <TouchableOpacity 
        style={styles.cameraControls}
        onPress={async ()=>{
          let picData = await theCamera.takePictureAsync();
          setPicture(picData.uri);
        }}
      >
        <Text style={styles.snapText}>Snap!</Text>
      </TouchableOpacity>
    </View>
  );
}

const Stack = createNativeStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Camera"   
      >
        <Stack.Screen name="Main" component={MainScreen} />
        <Stack.Screen name="Camera" component={CameraScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function ImageScreen () {
  return (
    <View style={styles.container}>
      <Image
        style={styles.logo}
        source={require('./assets/ImageNotAvailable.png')}
      />
      <Image
        style={styles.logo}
        source={{uri: 'https://reactnative.dev/img/tiny_logo.png'}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 400,
    height: 400,
    resizeMode: 'contain'
  },

  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 0.85,
  },
  cameraControls: {
    flex: 0.15, 
    justifyContent: 'flex-start', 
    alignItems: 'center',
    padding: '5%',
    width: '100%',
    backgroundColor: '#222'
  },
  snapText: {
    fontSize: 36,
    color: 'white'
  },
});

export default App;