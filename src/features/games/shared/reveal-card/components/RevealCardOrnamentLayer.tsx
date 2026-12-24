import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

type RevealCardOrnamentLayerProps = {
  color: string;
  intensity?: 'subtle' | 'luminous';
  showCompass?: boolean;
};

type RevealCardCompassSvgProps = {
  color: string;
  size: number;
  opacity?: number;
};

export function RevealCardCompassSvg({
  color,
  size,
  opacity = 0.14,
}: RevealCardCompassSvgProps) {
  return (
    <Svg
      pointerEvents="none"
      width={size}
      height={size}
      viewBox="0 0 206 206"
      style={StyleSheet.absoluteFill}>
      <G opacity={opacity} stroke={color} fill="none">
        <Circle cx="103" cy="103" r="86" strokeWidth="1.25" strokeDasharray="5 5" />
        <Circle cx="103" cy="103" r="69" strokeWidth="1" />
      </G>

      <G opacity={opacity} fill={color}>
        <Path d="M 103 4 L 107 14 L 103 18 L 99 14 Z" />
        <Path d="M 103 202 L 107 192 L 103 188 L 99 192 Z" />
        <Path d="M 4 103 L 14 99 L 18 103 L 14 107 Z" />
        <Path d="M 202 103 L 192 99 L 188 103 L 192 107 Z" />
      </G>
    </Svg>
  );
}

export function RevealCardOrnamentLayer({
  color,
  intensity = 'subtle',
  showCompass = true,
}: RevealCardOrnamentLayerProps) {
  const isLuminous = intensity === 'luminous';
  const compassOpacity = isLuminous ? 0.18 : 0.1;
  const sparkleOpacity = isLuminous ? 0.38 : 0.24;

  return (
    <Svg
      pointerEvents="none"
      viewBox="0 0 250 350"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}>
      {isLuminous ? (
        <>
          <Defs>
            <RadialGradient id="holoAura" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.20" />
              <Stop offset="50%" stopColor="#818CF8" stopOpacity="0.12" />
              <Stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="125" cy="175" r="98" fill="url(#holoAura)" />
        </>
      ) : null}

      {showCompass ? (
        <>
          <G opacity={compassOpacity} stroke={color} fill="none">
            <Circle cx="125" cy="175" r="80" strokeWidth="1.25" strokeDasharray="5 5" />
            <Circle cx="125" cy="175" r="58" strokeWidth="1" />
          </G>

          <G opacity={compassOpacity} fill={color}>
            <Path d="M 125 82 L 129 94 L 125 99 L 121 94 Z" />
            <Path d="M 125 268 L 129 256 L 125 251 L 121 256 Z" />
            <Path d="M 32 175 L 44 171 L 49 175 L 44 179 Z" />
            <Path d="M 218 175 L 206 171 L 201 175 L 206 179 Z" />
          </G>
        </>
      ) : null}

      <G opacity={sparkleOpacity}>
        <Path
          d="M 24 18 L 26 24 L 32 26 L 26 28 L 24 34 L 22 28 L 16 26 L 22 24 Z"
          fill="#4338CA"
        />
        <Path
          d="M 226 18 L 228 24 L 234 26 L 228 28 L 226 34 L 224 28 L 218 26 L 224 24 Z"
          fill="#006591"
        />
        <Path
          d="M 24 316 L 26 322 L 32 324 L 26 326 L 24 332 L 22 326 L 16 324 L 22 322 Z"
          fill="#006591"
        />
        <Path
          d="M 226 316 L 228 322 L 234 324 L 228 326 L 226 332 L 224 326 L 218 324 L 224 322 Z"
          fill="#4338CA"
        />
      </G>
    </Svg>
  );
}
