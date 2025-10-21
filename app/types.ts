export interface TPhoto {
  id: string;

  // base64 or URL source of the image
  src: string;
  width: number;
  height: number;
  x: number;
  y: number;
}


export interface TPrintDescription {
  canvas: {
    width: number;
    height: number;
    photo: TPhoto | null
  };
};
