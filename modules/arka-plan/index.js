import { requireOptionalNativeModule } from 'expo-modules-core';

// Android'de kıyafetin arka planını telefonda siler. Yoksa null.
export default requireOptionalNativeModule('ArkaPlan');
