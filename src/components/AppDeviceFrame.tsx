type Props = {
  device?: "iphone" | "ipad";
  src: string;
  alt: string;
  width: number;
  height: number;
  loading?: "lazy";
};

export default function AppDeviceFrame({ device = "iphone", src, alt, width, height, loading }: Props) {
  return (
    <div className={`app-device app-device-${device}`}>
      <div className="app-device-display">
        <img src={src} alt={alt} width={width} height={height} loading={loading} decoding="async" />
      </div>
      <span className="app-device-camera" aria-hidden="true" />
      {device === "iphone" && <span className="app-device-buttons" aria-hidden="true">
        <span className="app-device-button app-device-mute" />
        <span className="app-device-button app-device-volume-up" />
        <span className="app-device-button app-device-volume-down" />
        <span className="app-device-button app-device-power" />
      </span>}
    </div>
  );
}
