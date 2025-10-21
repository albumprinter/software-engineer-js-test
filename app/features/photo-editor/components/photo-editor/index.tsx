import {useRef} from "react";
import {usePrintDescription} from '@/features/photo-editor/contexts/printDescriptionContext'
import {convertTPhotoToHTMLImage} from "@/helpers/convertTPhotoToHTMLImage";
import {useDrawCanvasImage} from "@/features/photo-editor/hooks/useDrawCanvasImage";

export const PhotoEditor = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {printDescription, updateCanvasPhoto} = usePrintDescription();

  const {drawImageToCanvas} = useDrawCanvasImage(canvasRef);

  async function handlePhotoMove(moveBy: { x: number, y: number }) {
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

    const imageElement = await convertTPhotoToHTMLImage(
      currentPhoto
    )

    const photoDetails = drawImageToCanvas(
      imageElement,
      {
        offsetX: newOffsetX,
        offsetY: newOffsetY
      }
    );

    // Update the context with the new position
    updateCanvasPhoto({
      ...photoDetails
    });
  }

  const buttons = [
    {
      title: '<',
      handler: () => handlePhotoMove({x: -10, y: 0})
    },
    {
      title: '>',
      handler: () => handlePhotoMove({x: 10, y: 0})
    },
    {
      title: '^',
      handler: () => handlePhotoMove({x: 0, y: -10})
    },
    {
      title: 'v',
      handler: () => handlePhotoMove({x: 0, y: 10})
    },
  ]


  const handleConfigUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {

  }

  // Update the handlePhotoUpload to store the image reference
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files as FileList;
    if (!files || files.length === 0) return;

    const file = files[0];
    // check if file is valid Image
    switch (file.type) {
      case "image/jpeg":
      case "image/png":
      case "image/gif":
      case "image/webp":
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
            const photoDetails = drawImageToCanvas(
              img, {
                center: true
              }
            );

            console.log('photo details', photoDetails)

            // Update the context with the image details
            updateCanvasPhoto({
              id: Math.random().toString(36).substr(2, 9),
              src: img.src,
              ...photoDetails
            });
          };
        };
        reader.readAsDataURL(file);
        break;
      default:
        // Handle unsupported file types
        console.error("Unsupported file type:", file.type);
        break;
    }
  }


  return (
    <>
      <div data-testid="photo-editor">
        <h1>Photo Editor</h1>

        <div>
          <label htmlFor="fileSelector">Upload Images</label>
          <input
            accept="image/jpeg, image/png, image/gif, image/webp"
            data-testid="photo-editor-file-input" type="file" id="fileSelector" onChange={handlePhotoUpload}/>
        </div>

        <div>
          <label htmlFor="fileSelector">Load JSON config</label>
          <input
            type="file"
            accept=".json"
            data-testid="photo-editor-json-input"
            id="configSelector"
            onChange={handleConfigUpload}/>
        </div>

        {printDescription.canvas.photo && (
          <div>
            {buttons.map((btn, idx) => (
              <button
                key={idx} onClick={btn.handler}>{btn.title}</button>
            ))}

            <button>
              export photo config
            </button>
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


