import { useIsMobile } from '@/constants/responsive';
import { AppColors, AppFonts, Spacing } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSessionStore as useCommunityStore } from '../community/hooks/sessionStore';
import { useSessionStore } from '../community/services/userSession';
import { resolveAvatarImage } from '../resolveAvatar';

interface NavBarProps {
  onLogout?: () => void;
}

const NavBar: React.FC<NavBarProps> = ({ onLogout }) => {
  const session = useSessionStore((s) => s.user);
  const userName = useSessionStore((s) => s.user?.name);
  const level = useSessionStore((s) => s.user?.level);
  const miniAvatar = useSessionStore((s) => s.user?.avatar?.miniAvatar ?? null);
  // Same default look as the dashboard when no avatar has been saved yet
  const avatarSource = resolveAvatarImage(miniAvatar) ?? resolveAvatarImage('girl_hair1_skin1')!;
  const router = useRouter();
  const isMobile = useIsMobile();
  // Which section we're in, for the highlighted pill (Figma navbar)
  const path = usePathname().toLowerCase();
  const section =
    path.startsWith('/protected/game') || path.startsWith('/protected/chapters') || path.startsWith('/game') ? 'game'
    : path.startsWith('/protected/community') || path.startsWith('/community') ? 'community'
    : path.startsWith('/protected/diary') || path.startsWith('/diary') ? 'diary'
    : null;
  const linkStyle = (name: string) => [styles.navLink, section === name && styles.navLinkActive];
  const pillStyle = (name: string) => [styles.navPill, section === name && styles.navPillActive];
  const [showDropdown, setShowDropdown] = useState(false);
  const [avatarLayout, setAvatarLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const avatarRef = useRef<View>(null);
     const communitySession =
  useCommunityStore((s) => s.session);

  const handleAvatarPress = () => {
    avatarRef.current?.measureInWindow((x, y, width, height) => {
      setAvatarLayout({ x, y, width, height });
      setShowDropdown(true);
    });
  };

// Replace handleLogout
  const handleLogout = async () => {
    setShowDropdown(false);
    try {
      await AsyncStorage.multiRemove(['token', 'user']);
      useSessionStore.getState().clearUser();
    } catch (e) {
      console.error('Logout error:', e);
    }
    onLogout?.();
    router.replace('/auth/welcome');
  };

  const navLinks = (
      <View style={isMobile ? styles.navLinksMobile : styles.navLinks}>
        <TouchableOpacity style={pillStyle('game')} onPress={() => router.push('/protected/Game')}>
          <Text style={linkStyle('game')}>Game</Text>
        </TouchableOpacity>
        <TouchableOpacity
        style={pillStyle('community')}
        onPress={() => {
          if (communitySession) {
            router.push('/community/components/communityLanding');
          } else {
            router.push('/protected/Community');
          }
        }}
      >
          <Text style={linkStyle('community')}>Community</Text>
        </TouchableOpacity>
        <TouchableOpacity style={pillStyle('diary')} onPress={() => router.push('/protected/Diary')}>
          <Text style={linkStyle('diary')}>Diary</Text>
        </TouchableOpacity>
      </View>
  );

  return (
    <View style={[styles.navbar, isMobile && styles.navbarMobile]}>
      <TouchableOpacity onPress={() => router.push(userName ? '/protected/dashboard' : '/auth/welcome')}>
        <Text style={[styles.navLogo, isMobile && styles.navLogoMobile]}>Parkette</Text>
      </TouchableOpacity>

      {/* Links lead to logged-in pages, so only show them when signed in */}
      {!!userName && !isMobile && navLinks}

      <View style={[styles.navActions, isMobile && styles.navActionsMobile]}>
        {userName ? (
          // ── Logged-in: "Hi! Name" + profile pic avatar
          <TouchableOpacity
            ref={avatarRef}
            style={styles.userArea}
            onPress={handleAvatarPress}
            activeOpacity={0.85}
          >
            {!isMobile && <Text style={styles.hiText}>Hi! {userName.split(' ')[0]}</Text>}
            <View style={[styles.avatarImage, isMobile && styles.avatarImageMobile]}>
              <Image
                source={avatarSource}
                style={{
                  position: 'absolute', 
                  top: 11,
                  left: -2,
                  width: '100%',
                  height: '100%',
                  transform: [{ scale: 2 }],        // ← zoom level, adjust to taste
                }}
                resizeMode="contain"
              />
            </View>
          </TouchableOpacity>
        ) : (
          // ── Logged-out
          <>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={styles.navLogin}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navSignupBtn}
              onPress={() => router.push('/auth/signup')}
            >
              <Text style={styles.navSignupText}>{isMobile ? 'Sign up' : 'Parent signup'}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {!!userName && isMobile && navLinks}

      {/* ── Logout dropdown */}
      <Modal
        visible={showDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDropdown(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowDropdown(false)}>
          <View
            style={[
              styles.dropdown,
              {
                top: avatarLayout.y + avatarLayout.height + 8,
                right: 16,
              },
            ]}
          >
            {/* Header with avatar + name */}
            <View style={styles.dropdownHeader}>
            <View style={styles.dropdownAvatar}>
              <Image
                source={avatarSource}
                style={{
                  width: '100%',
                  height: '100%',
                  top: 5, 
                  left: -2,
                  transform: [{ scale: 2 }],
                }}
                resizeMode="contain"
              />
            </View>
              <View>
                <Text style={styles.dropdownHi}>Hi! {userName}</Text>
                <Text style={styles.dropdownSubtext}>Level: {level}</Text>
              </View>
            </View>

            <View style={styles.dropdownDivider} />

            <TouchableOpacity style={styles.dropdownItem} onPress={handleLogout}>
              <Text style={styles.dropdownLogout}>Log out</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  // ── Navbar
  navbar: {
    backgroundColor: AppColors.blue,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    elevation: 6,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    zIndex: 100,
  },
  // Phones: logo + actions on the first row, links wrap onto a second row
  navbarMobile: {
    height: 'auto',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  navLogoMobile: {
    fontSize: 22,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  navLinksMobile: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  navActionsMobile: {
    gap: Spacing.md,
    marginRight: 0,
  },
  avatarImageMobile: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  navLogo: {
    color: AppColors.lilac,
    fontSize: 24,
    fontFamily: AppFonts.title.fontFamily,
    padding: Spacing.md,
  },
  navLinks: {
    flexDirection: 'row',
    gap: 6,
    position: 'absolute',
    left: 0,
    right: 0,
    justifyContent: 'center',
  },
  navLink: {
    color: AppColors.lilac,
    fontSize: 16,
    fontFamily: AppFonts.title.fontFamily,
  },
  navPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
  },
  navPillActive: {
    backgroundColor: AppColors.lilac,
  },
  navLinkActive: {
    color: AppColors.blue,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    marginRight: Spacing.sm,
  },
  navLogin: {
    color: AppColors.lilac,
    fontSize: 16,
    fontFamily: AppFonts.title.fontFamily,
  },
  navSignupBtn: {
    backgroundColor: AppColors.lilac,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: 50,
  },
  navSignupText: {
    color: AppColors.blue,
    fontSize: 16,
    fontFamily: AppFonts.title.fontFamily,
  },

  // ── Logged-in user area (tappable row)
  userArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hiText: {
    color: AppColors.lilac,
    fontSize: 16,
    fontFamily: AppFonts.title.fontFamily, // matches heroTitle font
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: AppColors.lilac,
    overflow: 'hidden',   // ← required for scale + borderRadius to work together
  },

  // ── Dropdown
  modalOverlay: {
    flex: 1,
  },
  dropdown: {
    position: 'absolute',
    backgroundColor: AppColors.lilac,      // matches dashboard card color
    borderRadius: 16,
    minWidth: 200,
    shadowColor: AppColors.blue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 10,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: AppColors.blue,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: AppColors.lilacLight,
  },
  dropdownAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: AppColors.blue,
    overflow: 'hidden'
  },
  dropdownHi: {
    color: AppColors.blue,
    fontSize: 16,
    fontFamily: AppFonts.title.fontFamily,  // same heroTitle style
  },
  dropdownSubtext: {
    color: AppColors.blue,
    fontSize: 14,
    fontFamily: AppFonts.bodySmall.fontFamily,
    opacity: 0.6,
    marginTop: 1,
  },
  dropdownDivider: {
    height: 1.5,
    backgroundColor: AppColors.blue,
    opacity: 0.15,
  },
  dropdownItem: {
    padding: 16,
  },
  dropdownLogout: {
    color: '#e53935',
    fontSize: 15,
    fontFamily: AppFonts.title.fontFamily,
    fontWeight: '600',
  },
});

export default NavBar;