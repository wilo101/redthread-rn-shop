import React, {useRef} from 'react';
import {Animated, Image, Pressable, Text, TextInput, TextStyle, View, ViewStyle} from 'react-native';
import {C, F} from './theme';
import {IMG, ImgName} from './img';

export const row: ViewStyle = {flexDirection: 'row', alignItems: 'center'};
const APress = Animated.createAnimatedComponent(Pressable);
export function Tap({children, onPress, style, disabled, ...rest}: {children: React.ReactNode; onPress?: () => void; style?: ViewStyle | ViewStyle[]; disabled?: boolean; [k: string]: any}) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.timing(s, {toValue: v, duration: 90, useNativeDriver: false}).start();
  return (
    <APress onPress={disabled ? undefined : onPress} onPressIn={() => to(0.97)} onPressOut={() => to(1)} {...rest} style={[style as any, {transform: [{scale: s}]}]}>
      {children}
    </APress>
  );
}
export const T = ({children, style, ...r}: {children?: React.ReactNode; style?: TextStyle | TextStyle[]; [k: string]: any}) => (
  <Text {...r} style={[{fontFamily: F.reg, color: C.ink, fontSize: 14}, style as any]}>{children}</Text>
);
export const H = ({children, size = 28, color = C.red, style}: {children: React.ReactNode; size?: number; color?: string; style?: TextStyle}) => (
  <Text accessibilityRole="header" style={[{fontFamily: F.dispX, fontSize: size, lineHeight: size * 1.12, color, textTransform: 'uppercase'}, style as any]}>{children}</Text>
);
export const Ic = ({n, c = 'k', s = 22, style}: {n: string; c?: 'k' | 'w' | 'r' | 'g'; s?: number; style?: any}) => <Image source={IMG[`i_${n}_${c}` as ImgName]} style={[{width: s, height: s}, style]} />;
export const Photo = ({id, style, round}: {id: string; style?: any; round?: boolean}) => <Image source={IMG[id as ImgName]} resizeMode="cover" style={[round ? {borderRadius: 999} : null, style]} />;
export const Btn = ({label, onPress, style, disabled, ghost, light}: {label: string; onPress?: () => void; style?: ViewStyle; disabled?: boolean; ghost?: boolean; light?: boolean}) => (
  <Tap onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled: !!disabled}}
    style={{height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: ghost ? 'transparent' : light ? C.cream : C.red, borderWidth: ghost ? 1.5 : 0, borderColor: C.red, opacity: disabled ? 0.5 : 1, ...(style as object)}}>
    <T style={{fontFamily: F.bold, fontSize: 15, color: ghost ? C.red : light ? C.red : '#fff'}}>{label}</T>
  </Tap>
);
export const Circle = ({children, size = 40, bg = C.card, onPress, label}: {children: React.ReactNode; size?: number; bg?: string; onPress?: () => void; label: string}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line}}>{children}</Tap>
);
export const Sim = ({text}: {text?: string}) => (
  <View style={{backgroundColor: '#FFE9B8', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12}} accessibilityRole="alert">
    <T style={{fontSize: 12, color: '#4F3A00', fontFamily: F.med}}>{text ?? 'Local study build: no real shop, payment or delivery. Items and prices are sample data.'}</T>
  </View>
);
export const Msg = ({text, ok}: {text: string; ok?: boolean}) => (
  <View accessibilityRole="alert" style={{backgroundColor: ok ? '#DDF1E3' : '#FBDADD', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12}}>
    <T style={{fontSize: 13, fontFamily: F.med, color: ok ? '#124D28' : '#7A0C18'}}>{text}</T>
  </View>
);
export function Field({label, value, onChange, error, secure, placeholder, keyboard, testID}: {label: string; value: string; onChange: (s: string) => void; error?: string; secure?: boolean; placeholder?: string; keyboard?: any; testID?: string}) {
  return (
    <View style={{marginBottom: 12}}>
      <T style={{fontFamily: F.semi, fontSize: 12, color: C.grey, marginBottom: 4}}>{label}</T>
      <TextInput testID={testID} accessibilityLabel={label} value={value} onChangeText={onChange} secureTextEntry={secure} placeholder={placeholder} placeholderTextColor="#8A7577" keyboardType={keyboard} autoCapitalize="none"
        style={{height: 48, borderRadius: 14, backgroundColor: C.white, borderWidth: 1.5, borderColor: error ? C.red : C.line, paddingHorizontal: 14, fontFamily: F.reg, fontSize: 15, color: C.ink}} />
      {error ? <T style={{fontSize: 12, color: C.red, marginTop: 3, fontFamily: F.med}}>{error}</T> : null}
    </View>
  );
}
export const Pill = ({label, on, onPress, disabled, strike}: {label: string; on?: boolean; onPress?: () => void; disabled?: boolean; strike?: boolean}) => (
  <Tap onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected: !!on, disabled: !!disabled}}
    style={{minWidth: 46, height: 40, paddingHorizontal: 14, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.red : C.white, borderWidth: 1.5, borderColor: on ? C.red : C.line, opacity: disabled ? 0.55 : 1}}>
    <T style={{fontFamily: F.semi, fontSize: 13, color: on ? '#fff' : C.ink, textDecorationLine: strike ? 'line-through' : 'none'}}>{label}</T>
  </Tap>
);
