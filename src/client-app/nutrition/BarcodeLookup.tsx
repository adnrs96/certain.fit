import { useEffect, useRef, useState, type FormEvent } from "react";
import type { IScannerControls } from "@zxing/browser";
import { Camera, ImageUp, ScanLine } from "lucide-react";
import { canonicalBarcode, lookupBarcode, validBarcode } from "./catalog";
import type { Food } from "./model";

async function barcodeReader() {
  const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
    import("@zxing/browser"),
    import("@zxing/library"),
  ]);
  return {
    reader: new BrowserMultiFormatReader(new Map([
      [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E, BarcodeFormat.ITF]],
    ])),
    upce: BarcodeFormat.UPC_E,
  };
}

export default function BarcodeLookup({ onFood, onManual }: { onFood: (food: Food) => void; onManual: () => void }) {
  const [code, setCode] = useState("");
  const [camera, setCamera] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const request = useRef<AbortController>();
  const onFoodRef = useRef(onFood);
  onFoodRef.current = onFood;

  useEffect(() => () => request.current?.abort(), []);

  async function find(value: string) {
    if (!validBarcode(value)) {
      setStatus("");
      setError("Enter the full EAN or UPC number. The final digit must match the package.");
      return;
    }
    setError("");
    setStatus("Looking up package…");
    setCamera(false);
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const timer = window.setTimeout(() => controller.abort("timeout"), 12000);
    try {
      const food = await lookupBarcode(value, controller.signal);
      if (!controller.signal.aborted) onFoodRef.current(food);
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof TypeError ? "Can't reach Open Food Facts. Try again or use the package label." :
          error instanceof Error ? error.message : "The barcode couldn't be found.");
      } else if (controller.signal.reason === "timeout") {
        setError("Barcode lookup timed out. Try again or use the package label.");
      }
    } finally {
      window.clearTimeout(timer);
      if (request.current === controller) setStatus("");
    }
  }

  const findRef = useRef(find);
  findRef.current = find;
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!camera || !video.current) return;
    const preview = video.current;
    let active = true;
    let controls: IScannerControls | undefined;
    let found = false;
    let stream: MediaStream | undefined;
    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("No camera");
        const { reader, upce } = await barcodeReader();
        if (!active) return;
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" } } });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        controls = await reader.decodeFromStream(stream, preview, (result, _error, scanner) => {
          const value = result && canonicalBarcode(result.getText(), result.getBarcodeFormat() === upce);
          if (!active || found || !value || !validBarcode(value)) return;
          found = true;
          scanner.stop();
          setCode(value);
          void findRef.current(value);
        });
        if (!active) controls.stop();
        else if (!found) setStatus("Hold the barcode inside the frame.");
      } catch {
        if (active) {
          setStatus("");
          setError("The camera couldn't open. Allow camera access, scan a photo, or enter the code.");
          setCamera(false);
        }
      }
    }
    void start();
    return () => {
      active = false;
      controls?.stop();
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [camera]);

  async function scanPhoto(file: File) {
    if (file.size > 12 * 1024 * 1024) {
      setError("Choose a barcode photo under 12 MB.");
      return;
    }
    setCamera(false);
    setError("");
    setStatus("Reading photo…");
    const url = URL.createObjectURL(file);
    try {
      const { reader, upce } = await barcodeReader();
      const result = await reader.decodeFromImageUrl(url);
      if (!mounted.current) return;
      const number = canonicalBarcode(result.getText(), result.getBarcodeFormat() === upce);
      setCode(number);
      await find(number);
    } catch {
      if (mounted.current) {
        setStatus("");
        setError("No readable barcode in this photo. Try a sharper image or type the numbers.");
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void find(code.replace(/[\s-]/g, ""));
  }

  return (
    <div className="nt-stack">
      {camera && <div className="nt-camera"><video ref={video} autoPlay muted playsInline aria-label="Barcode camera preview" /></div>}
      <div className="nt-actions">
        <button className="ca-button" type="button" onClick={() => {
          setError("");
          setStatus(camera ? "" : "Starting camera…");
          setCamera(!camera);
        }} disabled={!camera && Boolean(status)}><Camera size={17} aria-hidden="true" /> {camera ? "Stop camera" : "Use camera"}</button>
        <label className="ca-button ca-button-secondary nt-file">
          <ImageUp size={17} aria-hidden="true" /> Scan a photo
          <input type="file" className="sr-only" accept="image/*" disabled={!camera && Boolean(status)} onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void scanPhoto(file);
          }} />
        </label>
      </div>
      <form className="nt-stack" onSubmit={submit}>
        <label className="nt-field">Barcode number
          <input autoComplete="off" inputMode="numeric" value={code} maxLength={24} onChange={(event) => setCode(event.currentTarget.value)} />
        </label>
        <button className="ca-button ca-button-secondary" type="submit" disabled={!code.trim() || Boolean(status) && !camera}><ScanLine size={17} aria-hidden="true" /> Look up barcode</button>
      </form>
      {status && <p className="nt-muted" role="status">{status}</p>}
      {error && <p className="nt-error" role="alert">{error}</p>}
      <p className="nt-muted">Package data by <a href="https://world.openfoodfacts.org/" target="_blank" rel="noreferrer">Open Food Facts</a> (ODbL). Check the package, especially serving size.</p>
      <button className="nt-text-button" type="button" onClick={onManual}>Enter a package label manually</button>
    </div>
  );
}
