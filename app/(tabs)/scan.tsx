import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, ScrollView, TextInput } from 'react-native';
import { ChemistService } from '@/src/services/ChemistService';
import { OcrService } from '@/src/services/OcrService';
import { MarketService } from '@/src/services/MarketService';
import { AnalysisResult, Product } from '@/src/types/domain';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Scan, X } from 'lucide-react-native';
import { ProductCard } from '@/components/ProductCard';

export default function App() {
    const [facing, setFacing] = useState<CameraType>('back');
    const [permission, requestPermission] = useCameraPermissions();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isFetchingBarcode, setIsFetchingBarcode] = useState(false);
    const [barcodeMode, setBarcodeMode] = useState(true); // Start in barcode mode
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [scannedProductName, setScannedProductName] = useState<string | null>(null);
    const [alternatives, setAlternatives] = useState<Product[]>([]);
    const [showNotFound, setShowNotFound] = useState(false);
    const [manualPrice, setManualPrice] = useState<string>('');
    const [manualPpiIndex, setManualPpiIndex] = useState<number | null>(null);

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

    const handleCapture = async () => {
        setIsAnalyzing(true);
        setAnalysis(null);
        setAlternatives([]);
        setScannedProductName(null);
        setManualPrice('');
        setManualPpiIndex(null);
        try {
            // 1. Simulate OCR
            const ingredients = await OcrService.simulateScan();

            // 2. Analyze
            const result = ChemistService.analyzeIngredients(ingredients);
            setAnalysis(result);

            // 3. Alternatives
            if (result.healthScore < 7 && result.inferredCategory && result.inferredCategory !== 'unknown') {
                const recs = MarketService.getAlternatives(result.inferredCategory);
                setAlternatives(recs);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleBarcodeScanned = async ({ type, data }: { type: string, data: string }) => {
        if (!barcodeMode || isFetchingBarcode || analysis || showNotFound) return;

        setIsFetchingBarcode(true);
        try {
            const result = await MarketService.fetchProductByBarcode(data);

            if (result.found && result.ingredientsText) {
                setScannedProductName(result.productName || 'Unknown Product');
                const cleaned = ChemistService.cleanIngredientText(result.ingredientsText);
                const analysisResult = ChemistService.analyzeIngredients(cleaned);
                setAnalysis(analysisResult);

                if (analysisResult.healthScore < 7 && analysisResult.inferredCategory && analysisResult.inferredCategory !== 'unknown') {
                    const recs = MarketService.getAlternatives(analysisResult.inferredCategory);
                    setAlternatives(recs);
                }
            } else {
                setShowNotFound(true);
            }
        } catch (error) {
            console.error(error);
            setShowNotFound(true);
        } finally {
            setIsFetchingBarcode(false);
        }
    };

    const closeOverlay = () => {
        setAnalysis(null);
        setAlternatives([]);
        setScannedProductName(null);
        setShowNotFound(false);
        setManualPrice('');
        setManualPpiIndex(null);
    };

    const switchToManualScan = () => {
        setShowNotFound(false);
        setBarcodeMode(false);
    };

    const handleManualPriceChange = (text: string) => {
        setManualPrice(text);

        const numericPrice = parseFloat(text);
        if (!isNaN(numericPrice) && numericPrice > 0 && analysis) {
            const ppiData = MarketService.calculateManualPPI(numericPrice, analysis.healthScore);
            setManualPpiIndex(ppiData.ppiIndex);
        } else {
            setManualPpiIndex(null);
        }
    };

    function toggleCameraFacing() {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    }

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing={facing}
                barcodeScannerSettings={{
                    barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"],
                }}
                onBarcodeScanned={barcodeMode ? handleBarcodeScanned : undefined}
            >
                <SafeAreaView style={styles.uiContainer}>
                    {/* Mode Toggle */}
                    <View style={styles.topControls}>
                        <TouchableOpacity
                            style={styles.modeToggle}
                            onPress={() => setBarcodeMode(!barcodeMode)}
                        >
                            <Text style={styles.modeText}>{barcodeMode ? "Barcode Mode" : "OCR Mode"}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Loading Overlay for Barcode */}
                    {isFetchingBarcode && (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="large" color="#FFD700" />
                            <Text style={styles.loadingText}>Fetching Product Info...</Text>
                        </View>
                    )}
                    {/* Header controls could go here */}

                    {/* Capture Button (Only in OCR mode) */}
                    {!barcodeMode && !isFetchingBarcode && !analysis && !showNotFound && (
                        <View style={styles.bottomControls}>
                            <TouchableOpacity style={styles.captureBtn} onPress={handleCapture} disabled={isAnalyzing}>
                                {isAnalyzing ? <ActivityIndicator color="#FFFDD0" /> : <Scan color="#FFFDD0" size={32} />}
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Not Found Fallback */}
                    {showNotFound && (
                        <View style={styles.notFoundOverlay}>
                            <Text style={styles.notFoundTitle}>Product Not Found</Text>
                            <Text style={styles.notFoundText}>We couldn't find this product in the global database.</Text>
                            <TouchableOpacity style={styles.fallbackBtn} onPress={switchToManualScan}>
                                <Text style={styles.fallbackBtnText}>Scan Ingredients Manually</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.closeBtn} onPress={closeOverlay}>
                                <Text style={styles.closeBtnText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Analysis Overlay */}
                    {analysis && (
                        <View style={styles.overlay}>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.overlayHeader}>
                                    <Text style={styles.overlayTitle}>{scannedProductName ? scannedProductName : "Analysis Complete"}</Text>
                                    <TouchableOpacity onPress={closeOverlay}>
                                        <X color="#36454F" size={24} />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.scoreContainer}>
                                    <Text style={styles.scoreLabel}>Health Score</Text>
                                    <Text style={[styles.scoreValue, { color: analysis.healthScore < 4 ? '#F44336' : analysis.healthScore < 8 ? '#FFC107' : '#4CAF50' }]}>
                                        {analysis.healthScore}/10
                                    </Text>
                                </View>

                                <Text style={styles.summary}>{analysis.safetySummary}</Text>

                                <View style={styles.ingredientsList}>
                                    <Text style={styles.listHeader}>Flagged Ingredients:</Text>
                                    {analysis.flaggedIngredients.length > 0 ? (
                                        analysis.flaggedIngredients.map((ing, index) => (
                                            <Text key={index} style={styles.ingredientItem}>• {ing.name} ({ing.description})</Text>
                                        ))
                                    ) : (
                                        <Text style={styles.safeText}>No harmful ingredients detected.</Text>
                                    )}
                                </View>

                                {/* Dynamic Price Input for OCR Mode */}
                                {!barcodeMode && analysis && (
                                    <View style={styles.priceSection}>
                                        <Text style={styles.priceLabel}>Enter Price to Calculate PPI:</Text>
                                        <View style={styles.priceInputContainer}>
                                            <Text style={styles.currencySymbol}>$</Text>
                                            <TextInput
                                                style={styles.priceInput}
                                                keyboardType="numeric"
                                                placeholder="0.00"
                                                placeholderTextColor="#999"
                                                value={manualPrice}
                                                onChangeText={handleManualPriceChange}
                                            />
                                            {manualPpiIndex !== null && (
                                                <View style={styles.dynamicPpiBadge}>
                                                    <Text style={styles.dynamicPpiText}>PPI: {manualPpiIndex}</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                )}

                                {/* Better Alternatives Section */}
                                {alternatives.length > 0 && (
                                    <View style={styles.alternativesSection}>
                                        <Text style={styles.alternativesTitle}>Better Alternatives For You</Text>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.alternativesList}>
                                            {alternatives.map((alt) => {
                                                const altAnalysis = ChemistService.analyzeIngredients(alt.ingredients);
                                                const ppi = MarketService.calculatePPI(alt, altAnalysis.healthScore);
                                                return <ProductCard key={alt.id} product={alt} ppiIndex={ppi.ppiIndex} />;
                                            })}
                                        </ScrollView>
                                    </View>
                                )}
                            </ScrollView>
                        </View>
                    )}

                </SafeAreaView>
            </CameraView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
    },
    message: {
        textAlign: 'center',
        paddingBottom: 10,
    },
    camera: {
        flex: 1,
    },
    uiContainer: {
        flex: 1,
        justifyContent: 'space-between',
    },
    topControls: {
        alignItems: 'center',
        paddingTop: 10,
    },
    modeToggle: {
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    modeText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#FFF',
        marginTop: 10,
        fontSize: 16,
        fontWeight: 'bold',
    },
    notFoundOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFDD0',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 30,
        alignItems: 'center',
    },
    notFoundTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#36454F',
        marginBottom: 10,
    },
    notFoundText: {
        fontSize: 14,
        color: '#36454F',
        textAlign: 'center',
        marginBottom: 20,
    },
    fallbackBtn: {
        backgroundColor: '#FFD700',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        marginBottom: 15,
        width: '100%',
        alignItems: 'center',
    },
    fallbackBtnText: {
        color: '#36454F',
        fontWeight: 'bold',
        fontSize: 16,
    },
    closeBtn: {
        padding: 10,
    },
    closeBtnText: {
        color: '#9E9E9E',
        fontWeight: 'bold',
    },
    bottomControls: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 40,
    },
    captureBtn: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#FFD700', // Gold
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    overlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFDD0', // Cream
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '80%',
    },
    overlayHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    overlayTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#36454F', // Charcoal
    },
    scoreContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    scoreLabel: {
        fontSize: 16,
        color: '#36454F',
    },
    scoreValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    summary: {
        fontSize: 16,
        fontStyle: 'italic',
        marginBottom: 15,
        color: '#36454F',
    },
    ingredientsList: {
        marginTop: 5,
    },
    listHeader: {
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#36454F',
    },
    ingredientItem: {
        color: '#D32F2F', // Red for danger
        marginBottom: 2,
    },
    safeText: {
        color: '#388E3C', // Green
    },
    alternativesSection: {
        marginTop: 24,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    alternativesTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#36454F',
        marginBottom: 12,
    },
    alternativesList: {
        paddingBottom: 8,
    },
    priceSection: {
        marginTop: 20,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    priceLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#36454F',
        marginBottom: 8,
    },
    priceInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderRadius: 12,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        height: 50,
    },
    currencySymbol: {
        fontSize: 18,
        color: '#36454F',
        fontWeight: '600',
        marginRight: 8,
    },
    priceInput: {
        flex: 1,
        fontSize: 18,
        color: '#212121',
        fontWeight: '500',
    },
    dynamicPpiBadge: {
        backgroundColor: '#F3E5F5',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        marginLeft: 10,
    },
    dynamicPpiText: {
        fontSize: 14,
        color: '#8E24AA',
        fontWeight: '800',
    }
});
