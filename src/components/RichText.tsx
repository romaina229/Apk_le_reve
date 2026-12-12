import { Text } from "react-native";
import type { StyleProp, TextStyle } from "react-native";

/** Affiche un texte où **ceci** apparaît en gras. */
export function RichText({ text, style, boldStyle }: { text: string; style?: StyleProp<TextStyle>; boldStyle?: StyleProp<TextStyle> }) {
  const parts = text.split("**");
  return (
    <Text style={style}>
      {parts.map((part, index) => (
        <Text key={index} style={index % 2 === 1 ? [{ fontWeight: "700" }, boldStyle] : undefined}>{part}</Text>
      ))}
    </Text>
  );
}
