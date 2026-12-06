import type { ReactNode } from "react";

type ImageProps = {
  children?: never;
  src: string;
  alt: string;
  width: number;
  height: number;
  loading?: "lazy";
};

type Props = { device?: "iphone" | "ipad" } & (ImageProps | { children: ReactNode });

export default function AppDeviceFrame(props: Props) {
  const { device = "iphone" } = props;
  return (
    <div className={`app-device app-device-${device}`}>
      <div className="app-device-display">
        {"src" in props
          ? <img src={props.src} alt={props.alt} width={props.width} height={props.height} loading={props.loading} decoding="async" />
          : props.children}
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
