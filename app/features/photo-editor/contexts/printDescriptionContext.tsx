import React, {
  createContext,
  type ReactNode,
  useContext,
  useState,
} from "react";
import { appConfig } from "@/config";
import type { TPhoto, TPrintDescription } from "@/types";

// Interface for the context value
interface PrintDescriptionContextType {
  printDescription: TPrintDescription;
  updateCanvasPhoto: (photo: Partial<TPhoto>) => void;
  updatePrintDescription: (printDescription: TPrintDescription) => void;
}

const defaultPrintDescription = {
  canvas: {
    width: appConfig.CANVAS_WIDTH_INCHES * appConfig.PIXELS_PER_INCH, // Default width in inches
    height: appConfig.CANVAS_HEIGHT_INCHES * appConfig.PIXELS_PER_INCH, // Default height in inches
    photo: null,
  },
} satisfies TPrintDescription;

// Create context with a default value
const PrintDescriptionContext = createContext<PrintDescriptionContextType>({
  printDescription: defaultPrintDescription,
  updateCanvasPhoto: () => {},
  updatePrintDescription: () => {},
});

interface PrintDescriptionProviderProps {
  children: ReactNode;
}

export const PrintDescriptionProvider = ({
  children,
}: PrintDescriptionProviderProps) => {
  // this state holds all the data in pixels, not inches
  const [printDescription, setPrintDescription] = useState<TPrintDescription>(
    defaultPrintDescription,
  );

  const updateCanvasPhoto = (photoUpdates: Partial<TPhoto>) => {
    const newPhoto = {
      ...(printDescription.canvas.photo ?? {}),
      ...photoUpdates,
    } as TPhoto;

    setPrintDescription((prev) => ({
      ...prev,
      canvas: {
        ...prev.canvas,
        photo: newPhoto,
      },
    }));
  };

  const updatePrintDescription = (printDescription: TPrintDescription) => {
    setPrintDescription(printDescription);
  };

  return (
    <PrintDescriptionContext.Provider
      value={{
        printDescription,
        updateCanvasPhoto,
        updatePrintDescription,
      }}
    >
      {children}
    </PrintDescriptionContext.Provider>
  );
};

export const usePrintDescription = () => useContext(PrintDescriptionContext);

export default PrintDescriptionContext;
