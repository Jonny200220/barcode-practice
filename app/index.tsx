import type { Barcode } from "@mgcrea/vision-camera-barcode-scanner";
import { CameraHighlights, useBarcodeScanner } from "@mgcrea/vision-camera-barcode-scanner";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Worklets } from "react-native-worklets-core";
import { Camera, useCameraDevice, useCameraPermission } from "react-native-vision-camera";

type ScannedBarcode = {
  value: string;
  type: string;
};

export default function Index() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice("back");
  const [scannedBarcode, setScannedBarcode] = useState<ScannedBarcode | null>(null);

  const handleBarcodeScanned = useCallback((barcodes: Barcode[]) => {
    if (barcodes.length > 0 && barcodes[0].value) {
      setScannedBarcode({
        value: barcodes[0].value,
        type: barcodes[0].type ?? "Desconocido",
      });
    }
  }, []);

  const handleBarcodeScannedJS = Worklets.createRunOnJS(handleBarcodeScanned);

  const { props: cameraProps, highlights } = useBarcodeScanner({
    fps: 5,
    barcodeTypes: ["qr", "ean-13", "code-128", "code-39"],
    onBarcodeScanned: (barcodes) => {
      "worklet";
      handleBarcodeScannedJS(barcodes);
    },
  });

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>Se requiere permiso de cámara para escanear.</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Conceder permiso</Text>
        </Pressable>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>No se encontró una cámara disponible.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera style={styles.camera} device={device} isActive={true} {...cameraProps} />
      <CameraHighlights highlights={highlights} color="#007AFF" />

      <View style={styles.overlay}>
        <View style={styles.resultCard}>
          {scannedBarcode ? (
            <>
              <Text style={styles.resultLabel}>Contenido</Text>
              <Text style={styles.resultValue}>{scannedBarcode.value}</Text>
            </>
          ) : (
            <Text style={styles.hint}>Apunta la cámara a un código de barras</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
  },
  resultCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 8,
  },
  resultType: {
    fontSize: 16,
    fontWeight: "700",
    color: "#007AFF",
    marginBottom: 4,
  },
  resultValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    textAlign: "center",
    marginBottom: 16,
  },
  helloWorld: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111",
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
