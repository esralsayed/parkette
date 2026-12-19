import Hamster from "@/assets/svgs/community/animals/hamester.svg";
import { useIsMobile } from "@/constants/responsive";
import { AppColors, AppFonts } from "@/constants/theme";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import Svg, { Path } from "react-native-svg";

// ── Types ─────────────────────────────────────────────────────────────────────

interface NavLink {
  label: string;
  href: string;
}

interface SocialLinkItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

// ── Data ──────────────────────────────────────────────────────────────────────

const REPO_URL = "https://github.com/esralsayed/parkette";

const learnMoreLinks: NavLink[] = [
  { label: "About Parkette", href: `${REPO_URL}#readme` },
  { label: "How the AI works", href: `${REPO_URL}#how-the-ai-fits-in` },
  { label: "Source code",     href: REPO_URL },
];

// ── SVG Icons ─────────────────────────────────────────────────────────────────

const GitHubIcon: React.FC<{ color: string }> = ({ color }) => (
  <Svg viewBox="0 0 24 24" width={22} height={22}>
    <Path
      fill={color}
      d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
    />
  </Svg>
);

// ── Footer ────────────────────────────────────────────────────────────────────

const Footer: React.FC = () => {
  const isMobile = useIsMobile();
  // Floating animation for mascot
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -8,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [floatAnim]);

  const openURL = (url: string) => {
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open URL:", err)
    );
  };

  const socialLinks: SocialLinkItem[] = [
    {
      label: "GitHub",
      href: REPO_URL,
      icon: <GitHubIcon color="#a8bfff" />,
    },
  ];


  return (
    <View style={styles.footer}>
      {/* ── Main grid ── */}
      <View style={styles.grid}>

        {/* Row 1: Brand + Social side by side */}
        <View style={[styles.row, isMobile && m.row]}>
          {/* Brand */}
          <View style={[styles.brandCol, isMobile && m.col]}>
            <Text style={[styles.brandText]}>
              Parkette
            </Text>
          </View>

    
          {/* Learn More */}
          <View style={[styles.col, isMobile && m.col]}>
            <Text style={[styles.colHeading]}>
              Learn More
            </Text>
            {learnMoreLinks.map((link) => (
              <TouchableOpacity
                key={link.href}
                onPress={() => openURL(link.href)}
                accessibilityRole="link"
                accessibilityLabel={link.label}
                style={styles.navLinkBtn}
              >
                <Text style={[styles.navLinkText, isMobile && m.navLinkText]}>
                  {link.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Contact Us */}
          <View style={[styles.col, isMobile && m.col]}>
            <Text style={[styles.colHeading]}>
              Contact Us
            </Text>
            <View style={styles.contactItem}>
              <Text style={[styles.contactLabel]}>
                Found a bug or have an idea?
              </Text>
              <TouchableOpacity
                onPress={() => openURL(`${REPO_URL}/issues`)}
                accessibilityRole="link"
                accessibilityLabel="Open an issue on GitHub"
              >
                <Text style={[styles.contactValue]}>
                  Open an issue on GitHub
                </Text>
              </TouchableOpacity>
            </View>
          </View>

                    {/* Social Media */}
          <View style={[styles.col, isMobile && m.col]}>
            <Text style={[styles.colHeading]}>
              Follow the project
            </Text>
            <View style={styles.socialIcons}>
              {socialLinks.map((s) => (
                <TouchableOpacity
                  key={s.label}
                  onPress={() => openURL(s.href)}
                  accessibilityLabel={s.label}
                  accessibilityRole="link"
                  style={styles.socialIconBtn}
                >
                  {s.icon}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* ── Mascot ── */}
      {!isMobile && (
        <Animated.View
          style={[styles.mascot, { transform: [{ translateY: floatAnim }] }]}
          accessibilityElementsHidden
        >
          <Hamster />
        </Animated.View>
      )}

      {/* ── Divider ── */}
      <View style={styles.divider} />

      {/* ── Copyright ── */}
      <View style={styles.bottomBar}>
        <Text style={[styles.copyright, isMobile && m.copyright]}>
          © 2025 Parkette · A bachelor's project
        </Text>
      </View>
    </View>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  footer: {
    backgroundColor: AppColors.blue,
    paddingTop: 50,
    paddingHorizontal: 24,
    position: "relative",
  },
  grid: {
    gap: 32,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginLeft: 50,
    marginRight: 50
  },
  col: {
    flex: 1,
    gap: 2,
  },
  brandCol: {
    flex: 1,
    gap: 2
    //justifyContent: "center",
  },
  brandText: {
    ...AppFonts.title,
    fontSize: 20,
    color: AppColors.lilac,
    letterSpacing: 2,
    lineHeight: 26,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  socialCol: {
    flex: 1,
    alignItems: "flex-end",
    gap: 12,
  },
  colHeading: {
    ...AppFonts.title,
    fontSize: 20,
    color: AppColors.lilac,
    letterSpacing: 1,
    marginBottom: 20,
  },
  socialIcons: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  socialIconBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  navLinkBtn: {
    marginBottom: 12,
  },
  navLinkText: {
    ...AppFonts.body,
    fontSize: 18,
    color: AppColors.lilac,
    letterSpacing: 0.5,
    lineHeight: 14,
  },
  contactItem: {
    flexDirection: "column",
    gap: 6,
  },
  contactLabel: {
    ...AppFonts.body,
    fontSize: 20,
    color: AppColors.lilac,
  },
  contactValue: {
    ...AppFonts.body,
    fontSize: 18,
    color: "#e8eaf6",
    letterSpacing: 0.5,
    textDecorationLine: "underline",
  },
  mascot: {
    position: "absolute",
    bottom: 56,
    right: 24,
    marginRight: 50
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(168,191,255,0.2)",
    marginTop: 30,
  },
  bottomBar: {
    alignItems: "center",
    paddingVertical: 16,
  },
  copyright: {
    ...AppFonts.body,
    fontSize: 14,
    color: "#6b85cc",
    letterSpacing: 1,
  },
});

export default Footer;
// Phones: two columns per row instead of four squeezed ones
const m = StyleSheet.create({
  row: {
    flexWrap: "wrap",
    marginLeft: 0,
    marginRight: 0,
    rowGap: 28,
  },
  col: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "47%",
  },
  navLinkText: {
    lineHeight: 22,
  },
  copyright: {
    fontSize: 12,
    textAlign: "center",
  },
});
