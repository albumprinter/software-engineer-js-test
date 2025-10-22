import { useRef } from "react";
import { usePrintDescription } from "@/features/photo-editor/contexts/printDescriptionContext";
import { useDrawCanvasImage } from "@/features/photo-editor/hooks/useDrawCanvasImage";
import { convertTPhotoToHTMLImage } from "@/helpers/convertTPhotoToHTMLImage";
import { downloadFileInBrowser } from "@/helpers/downloadFileInBrowser";
import {
  printDescriptionToInches,
  printDescriptionToPixels,
} from "@/helpers/inchesUtils";
import { validatePrintDescriptionStructure } from "@/helpers/validatePrintDescriptionStructure";

type PhotoEditorProps = {};

type TPoint = {
  x: number;
  y: number;
};

export const PhotoEditor = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { printDescription, updateCanvasPhoto, updatePrintDescription } =
    usePrintDescription();

  const { drawImageToCanvas } = useDrawCanvasImage(canvasRef);

  async function handlePhotoMove(moveBy: TPoint) {
    const currentPhoto = printDescription.canvas.photo;

    if (!currentPhoto) return;

    // Calculate new offsets
    const newOffsetX = currentPhoto.x + moveBy.x;
    const newOffsetY = currentPhoto.y + moveBy.y;

    // Get context
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imageElement = await convertTPhotoToHTMLImage(currentPhoto);

    const photoDetails = drawImageToCanvas(imageElement, {
      offsetX: newOffsetX,
      offsetY: newOffsetY,
    });

    // Update the context with the new position
    updateCanvasPhoto({
      ...photoDetails,
    });
  }

  const buttons = [
    {
      testId: "photo-editor-move-left-button",
      title: "<",
      handler: () => handlePhotoMove({ x: -10, y: 0 }),
    },
    {
      testId: "photo-editor-move-right-button",
      title: ">",
      handler: () => handlePhotoMove({ x: 10, y: 0 }),
    },
    {
      testId: "photo-editor-move-top-button",
      title: "^",
      handler: () => handlePhotoMove({ x: 0, y: -10 }),
    },
    {
      testId: "photo-editor-move-down-button",
      title: "v",
      handler: () => handlePhotoMove({ x: 0, y: 10 }),
    },
  ];

  const handleConfigExport = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    const convertedPrintDescription =
      printDescriptionToInches(printDescription);

    console.log("exporting print description", convertedPrintDescription);

    try {
      downloadFileInBrowser(
        JSON.stringify(convertedPrintDescription, null, 2),
        "print-description.json",
        "application/json",
      );
    } catch (error) {
      alert(`Error exporting print description ${error.message}`);
    }
  };

  const handleConfigUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const jsonContent = event.target?.result as string;
        const parsedData = JSON.parse(jsonContent);

        // Validate the structure
        const validation = validatePrintDescriptionStructure(parsedData);

        if (!validation.valid) {
          alert(`Invalid print description format: ${validation.error}`);
          return;
        }

        const newPrintDescription = printDescriptionToPixels(parsedData);

        updatePrintDescription(newPrintDescription);

        const importedPhoto = newPrintDescription.canvas.photo;

        // Use the parsed data
        if (importedPhoto) {
          // If there's a photo in the config, draw it
          const imageElement = await convertTPhotoToHTMLImage(importedPhoto);

          drawImageToCanvas(imageElement, {
            offsetX: importedPhoto.x,
            offsetY: importedPhoto.y,
          });
        }
      } catch (error) {
        alert(`Error loading configuration: ${error.message}`);
      }
    };

    reader.readAsText(file);
  };

  // Update the handlePhotoUpload to store the image reference
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files as FileList;
    if (!files || files.length === 0) return;

    const file = files[0];

    const validImageTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    if (validImageTypes.includes(file.type)) {
      const reader = new FileReader();

      reader.onload = () => {
        const img = new Image();
        img.src = reader.result as string;
        img.onload = () => {
          const canvas = canvasRef.current;
          if (!canvas) return;

          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw the image and get its details
          const photoDetails = drawImageToCanvas(img, {
            center: true,
          });

          // Update the context with the image details
          updateCanvasPhoto({
            id: Math.random().toString(36).substr(2, 9),
            src: img.src,
            ...photoDetails,
          });
        };
      };

      reader.readAsDataURL(file);
    } else {
      alert(
        "Unsupported file type. Please upload a JPEG, PNG, GIF, or WEBP image.",
      );
    }
  };

  return (
    <>
      <div data-testid="photo-editor">
        <h1>Photo Editor</h1>

        <div>
          <label htmlFor="fileSelector">Upload Images</label>
          <input
            accept="image/jpeg, image/png, image/gif, image/webp"
            data-testid="photo-editor-file-input"
            type="file"
            id="fileSelector"
            onChange={handlePhotoUpload}
          />
        </div>

        <div>
          <label htmlFor="fileSelector">Load JSON config</label>
          <input
            type="file"
            accept=".json"
            data-testid="photo-editor-json-input"
            id="configSelector"
            onChange={handleConfigUpload}
          />
        </div>

        {printDescription.canvas.photo && (
          <div>
            {buttons.map((btn, idx) => (
              <button
                data-testid={btn.testId}
                key={btn.testId}
                onClick={btn.handler}
              >
                {btn.title}
              </button>
            ))}

            <button onClick={handleConfigExport}>export photo config</button>
          </div>
        )}
      </div>

      <canvas
        data-testid="photo-editor-canvas"
        height={printDescription.canvas.height}
        width={printDescription.canvas.width}
        ref={canvasRef}
      />
    </>
  );
};
