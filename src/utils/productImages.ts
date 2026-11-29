import pulseOximeterImg from '../assets/images/product_pulse_oximeter_1795642470111.jpg';
import irThermometerImg from '../assets/images/product_ir_thermometer_1795642471129.jpg';
import earbudsMiniImg from '../assets/images/product_earbuds_mini_1795642471005.jpg';
import smartBpCuffImg from '../assets/images/product_smart_bp_cuff_1795642471900.jpg';
import ecgSmartBandImg from '../assets/images/product_ecg_smart_band_1795642471372.jpg';
import meshNebulizerImg from '../assets/images/product_mesh_nebulizer_1795642472226.jpg';
import pocketUltrasoundImg from '../assets/images/product_pocket_ultrasound_1795642472727.jpg';
import veinScannerImg from '../assets/images/product_vein_scanner_1795643512665.jpg';
import ecgConsoleImg from '../assets/images/product_ecg_console_1795643511987.jpg';
import dopplerProImg from '../assets/images/product_doppler_pro_1795643513237.jpg';

const PRODUCT_IMAGES_BY_ID: Record<string, string> = {
  pearl: pulseOximeterImg,
  silver: irThermometerImg,
  gold: earbudsMiniImg,
  platinum: smartBpCuffImg,
  diamond: ecgSmartBandImg,
  ruby: meshNebulizerImg,
  hero: pocketUltrasoundImg,
  apex_50k: veinScannerImg,
  titan_70k: ecgConsoleImg,
  sovereign_100k: dopplerProImg
};

const PRODUCT_IMAGES_BY_ICON: Record<string, string> = {
  Activity: pulseOximeterImg,
  Thermometer: irThermometerImg,
  Headphones: earbudsMiniImg,
  HeartPulse: smartBpCuffImg,
  Watch: ecgSmartBandImg,
  Stethoscope: meshNebulizerImg,
  ScanLine: veinScannerImg,
  Cpu: pocketUltrasoundImg
};

export function getProductImage(tierId: string, iconName?: string): string {
  return (
    PRODUCT_IMAGES_BY_ID[tierId] ||
    (iconName ? PRODUCT_IMAGES_BY_ICON[iconName] : '') ||
    pulseOximeterImg
  );
}
