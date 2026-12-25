import { requireOptionalNativeModule } from 'expo-modules-core';

// Android'de Google ML Kit ile kıyafetin arka planını siler. Yoksa null.
export default requireOptionalNativeModule('ArkaPlan');
