import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('visible app names and the new return scheme use the approved app name', async () => {
    const appConfig = JSON.parse(await readFile('app.json', 'utf8')).expo;
    const androidStrings = await readFile('android/app/src/main/res/values/strings.xml', 'utf8');
    const iosInfo = await readFile('ios/HappyFieldApp/Info.plist', 'utf8');
    const androidManifest = await readFile('android/app/src/main/AndroidManifest.xml', 'utf8');

    assert.equal(appConfig.name, 'Fashion E-Commerce App');
    assert.equal(appConfig.scheme, 'fashion-e-commerce-app');
    assert.match(androidStrings, /<string name="app_name">Fashion E-Commerce App<\/string>/);
    assert.match(iosInfo, /<string>Fashion E-Commerce App<\/string>/);
    assert.match(iosInfo, /<string>fashion-e-commerce-app<\/string>/);
    assert.match(androidManifest, /android:scheme="fashion-e-commerce-app"/);
    assert.ok(
        appConfig.android.intentFilters[0].data.some(
            (entry) => entry.scheme === 'fashion-e-commerce-app',
        ),
    );
});

test('customer and staff facing copy contains no carried-over retailer names', async () => {
    const files = [
        'src/screens/LoginScreen/index.js',
        'src/screens/UserTypeSelectionScreen/index.js',
        'src/screens/ProfileScreen/SettingsScreen.js',
        'src/navigation/AdminDrawerNavigator.js',
        'src/components/Review/ReportReviewModal.js',
        'src/components/Review/ReviewDetailModal.js',
    ];
    const copy = (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n');

    assert.doesNotMatch(copy, /Computer Store|HappyField|H&M|FPTshop|Fashion Central Store/i);
});
