import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedProps,
    withTiming,
    Easing,
    useDerivedValue
} from 'react-native-reanimated';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface PPIGaugeProps {
    score: number;
    color: string;
    category: string;
}

export const PPIGauge: React.FC<PPIGaugeProps> = ({ score, color, category }) => {
    const radius = 70;
    const strokeWidth = 15;
    const circleLength = 2 * Math.PI * radius; // Circumference
    const halfCircle = radius + strokeWidth;

    // PPI Score is usually 0-2.0. We want to map this to a semi-circle (0 to 180 degrees, or 0 to 0.5 strokeOffset)
    // But for a full circular gauge style where we only draw part of it:
    // Let's do a 240 degree gauge (common for speedometers).

    const progress = useSharedValue(0);

    useEffect(() => {
        // Map score (0-2) to progress (0-1)
        const normalizedScore = Math.min(Math.max(score, 0), 2) / 2;
        progress.value = withTiming(normalizedScore, {
            duration: 1500,
            easing: Easing.out(Easing.exp),
        });
    }, [score]);

    const animatedProps = useAnimatedProps(() => {
        const strokeDashoffset = circleLength * (1 - progress.value * 0.75); // Draw up to 75% of circle max
        return {
            strokeDashoffset,
        };
    });

    return (
        <View style={styles.container}>
            <View style={styles.gaugeContainer}>
                <Svg width={halfCircle * 2} height={halfCircle * 2} viewBox={`0 0 ${halfCircle * 2} ${halfCircle * 2}`}>
                    <G rotation="-135" origin={`${halfCircle}, ${halfCircle}`}>
                        {/* Background Track */}
                        <Circle
                            cx={halfCircle}
                            cy={halfCircle}
                            r={radius}
                            stroke="#E0E0E0"
                            strokeWidth={strokeWidth}
                            strokeOpacity={0.3}
                            fill="transparent"
                            strokeDasharray={circleLength}
                            strokeDashoffset={circleLength * 0.25} // Leave 25% gap at bottom
                            strokeLinecap="round"
                        />

                        {/* Active Arc */}
                        <AnimatedCircle
                            cx={halfCircle}
                            cy={halfCircle}
                            r={radius}
                            stroke={color}
                            strokeWidth={strokeWidth}
                            fill="transparent"
                            strokeDasharray={circleLength}
                            animatedProps={animatedProps}
                            strokeLinecap="round"
                        />
                    </G>
                </Svg>

                {/* Score Text Overlay */}
                <View style={styles.scoreOverlay}>
                    <Text style={[styles.scoreText, { color }]}>{score}</Text>
                    <Text style={styles.ppiLabel}>PPI</Text>
                </View>
            </View>

            <Text style={[styles.categoryText, { color }]}>{category}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
    },
    gaugeContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scoreOverlay: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scoreText: {
        fontSize: 42,
        fontWeight: 'bold',
    },
    ppiLabel: {
        color: '#36454F',
        fontSize: 14,
        fontWeight: '600',
        marginTop: -4,
    },
    categoryText: {
        marginTop: 10,
        fontSize: 22,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        textShadowColor: 'rgba(0, 0, 0, 0.1)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    }
});
