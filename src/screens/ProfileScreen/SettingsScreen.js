import React from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAppLanguage } from '../../locales/language';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Feather } from 'react-native-vector-icons';
import Colors from '../../styles/Color';

const SettingsScreen = ({ navigation }) => {
    const { t, i18n } = useTranslation();
    const chooseLanguage = () =>
        Alert.alert(t('common.language'), undefined, [
            { text: t('common.english'), onPress: () => setAppLanguage('en', AsyncStorage) },
            { text: t('common.vietnamese'), onPress: () => setAppLanguage('vi', AsyncStorage) },
            { text: t('common.cancel'), style: 'cancel' },
        ]);
    const settingSections = [
        {
            title: t('settings.account'),
            items: [
                {
                    id: 'profile',
                    title: t('settings.editProfile'),
                    icon: 'user',
                    onPress: () => navigation.navigate('DetailProfileScreen'),
                    showArrow: true,
                },
                {
                    id: 'changePassword',
                    title: t('settings.changePassword'),
                    icon: 'lock',
                    onPress: () => {
                        console.log('Navigating to ChangePasswordScreen');
                        navigation.navigate('ChangePasswordScreen');
                    },
                    showArrow: true,
                },
                {
                    id: 'privacy',
                    title: t('settings.privacy'),
                    icon: 'shield',
                    onPress: () => {},
                    showArrow: true,
                },
            ],
        },
        {
            title: t('settings.notifications'),
            items: [
                {
                    id: 'push',
                    title: t('settings.push'),
                    icon: 'bell',
                    onPress: () => {},
                    showArrow: true,
                },
            ],
        },
        {
            title: t('settings.support'),
            items: [
                {
                    id: 'help',
                    title: t('settings.help'),
                    icon: 'help-circle',
                    onPress: () => {},
                    showArrow: true,
                },
                {
                    id: 'contact',
                    title: t('settings.contact'),
                    icon: 'mail',
                    onPress: () => {},
                    showArrow: true,
                },
            ],
        },
    ];

    settingSections.push({
        title: t('common.language'),
        items: [
            {
                id: 'language',
                title: t('common.language'),
                value: i18n.language === 'vi' ? t('common.vietnamese') : t('common.english'),
                icon: 'globe',
                onPress: chooseLanguage,
                showArrow: true,
            },
        ],
    });

    const renderSettingItem = (item) => (
        <TouchableOpacity
            key={item.id}
            style={styles.settingItem}
            onPress={item.onPress}
            activeOpacity={0.7}
        >
            <View style={styles.settingItemLeft}>
                <View style={styles.iconContainer}>
                    <Feather name={item.icon} size={20} color={Colors.primary} />
                </View>
                <View style={styles.settingItemContent}>
                    <Text style={styles.settingItemTitle}>{item.title}</Text>
                    {item.value && <Text style={styles.settingItemValue}>{item.value}</Text>}
                </View>
            </View>
            {item.showArrow && (
                <Feather name="chevron-right" size={20} color={Colors.textSecondary} />
            )}
        </TouchableOpacity>
    );

    const renderSection = (section) => (
        <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>{section.items.map(renderSettingItem)}</View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Feather name="arrow-left" size={24} color={Colors.blackColor} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('settings.title')}</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Settings Sections */}
                {settingSections.map(renderSection)}

                {/* App Info */}
                <View style={styles.appInfoContainer}>
                    <Text style={styles.appName}>Fashion E-Commerce App</Text>
                    <Text style={styles.appVersion}>
                        {t('settings.version', { version: '1.0.0' })}
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.whiteBgColor,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: Colors.whiteColor,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderColor,
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    placeholder: {
        width: 34,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    section: {
        marginBottom: 24,
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    sectionContent: {
        backgroundColor: Colors.whiteColor,
        borderRadius: 12,
        overflow: 'hidden',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderColor,
    },
    settingItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    settingItemContent: {
        flex: 1,
    },
    settingItemTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    settingItemValue: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
    appInfoContainer: {
        alignItems: 'center',
        paddingVertical: 32,
        marginTop: 20,
    },
    appName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    appVersion: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
});

export default SettingsScreen;
