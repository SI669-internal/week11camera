
import { StyleSheet, Text, View, Image, TouchableOpacity, Button } from 'react-native';
import { useState, createContext, useContext, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from 
    '@react-navigation/native-stack';
import { CameraView, useCameraPermissions } from 'expo-camera';


import { initializeApp, getApps } from 'firebase/app';
import { getStorage, uploadBytes, ref, getDownloadURL } from 'firebase/storage';
import { firebaseConfig } from './Secrets';

let app;
if (getApps().length == 0){
  app = initializeApp(firebaseConfig);
} 
const storage = getStorage(app);
const IMAGE_FILE_NAME = 'currentImage.jpg';

const saveImage = async (imageUri) => {
    try {
      // fetch the image object from the local filesystem
      const response = await fetch(imageUri);
      const imageBlob = await response.blob(); 
      
      const currentPhotoRef = ref(storage, IMAGE_FILE_NAME);

      // then upload it to Firebase Storage
      await uploadBytes(currentPhotoRef, imageBlob);
    } catch(e) {
      console.log(e);
    } 
}

const loadImage = async (setImage) => {
  const currentPhotoRef = ref(storage, IMAGE_FILE_NAME);
  const imageUri = await getDownloadURL(currentPhotoRef);
  setImage(imageUri);
}

function MainScreen({navigation}) {
  const [image, setImage] = useContext(ImageContext);

  useEffect(() => {
    const initImage = async() => {
      await loadImage(setImage)
    }
    initImage();
  }, []);

  let imgToDisplay;

  if (!image) {
    imgToDisplay = require('./assets/ImageNotAvailable.png');
  } else {
    imgToDisplay = { uri: image };
  }
  return (
    <View style={styles.container}>
      <Image
        style={styles.logo}
        source={imgToDisplay}
      />
      <TouchableOpacity 
        style={styles.cameraControls}
        onPress={async ()=>{
          navigation.navigate('Camera');
        }}
      >
        <Text style={styles.snapText}>Take a new Picture!</Text>
      </TouchableOpacity>
    </View>
  );
}

function CameraScreen({navigation}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [image, setImage] = useContext(ImageContext);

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
          await saveImage(picData.uri);
          setImage(picData.uri);
          navigation.goBack();
        }}
      >
        <Text style={styles.snapText}>Snap!</Text>
      </TouchableOpacity>
    </View>
  );
}

const Stack = createNativeStackNavigator();
const ImageContext = createContext(undefined);

function App() {
  const [image, setImage] = useState();
  return (
    <ImageContext.Provider value={[image, setImage]}>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Main"   
        >
          <Stack.Screen name="Main" component={MainScreen} />
          <Stack.Screen name="Camera" component={CameraScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </ImageContext.Provider>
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
export {ImageContext};