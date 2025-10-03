import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  Image,
  TouchableOpacity,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);

  const [location, setLocation] = useState<Location.LocationObject | null>(
    null
  );
  const [title, setTitle] = useState("");

  // Solicitar permissão de localização
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permissão de localização negada");
      }
    })();
  }, []);

  const takePicture = async (camera: any) => {
    if (camera) {
      const photoData = await camera.takePictureAsync();
      setPhoto(photoData.uri);
      setCameraOpen(false);
    }
  };

  const getLocation = async () => {
    let loc = await Location.getCurrentPositionAsync({});
    setLocation(loc);
  };

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text>Precisamos da permissão para usar a câmera</Text>
        <Button onPress={requestPermission} title="Dar permissão" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>App 1 - Fotos de lugares visitados</Text>

      {/* Foto tirada */}
      {photo && <Image source={{ uri: photo }} style={styles.photo} />}

      {/* Campo de texto */}
      <TextInput
        style={styles.input}
        placeholder="Digite o nome do local"
        value={title}
        onChangeText={setTitle}
      />

      {/* Botões lado a lado */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => setCameraOpen(true)}
        >
          <Text style={styles.btnText}>Tirar Foto</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={getLocation}>
          <Text style={styles.btnText}>Localizar no mapa</Text>
        </TouchableOpacity>
      </View>

      {/* Camera */}
      {cameraOpen && (
        <CameraView style={styles.camera} facing="back">
          {({ camera }) => (
            <View style={styles.captureBtn}>
              <Button title="Capturar" onPress={() => takePicture(camera)} />
            </View>
          )}
        </CameraView>
      )}

      {/* Mapa */}
      {location && (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title={title || "Local visitado"}
          />
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 5,
    padding: 10,
    width: "100%",
    marginVertical: 10,
  },
  photo: {
    width: "100%",
    height: 180,
    resizeMode: "cover",
    borderRadius: 5,
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginVertical: 10,
  },
  btn: {
    flex: 1,
    backgroundColor: "#ccc",
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 5,
    alignItems: "center",
  },
  btnText: {
    fontWeight: "bold",
  },
  camera: {
    width: "100%",
    height: 300,
    marginVertical: 10,
  },
  captureBtn: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
  },
  map: {
    width: "100%",
    height: 180,
    marginTop: 10,
  },
});
