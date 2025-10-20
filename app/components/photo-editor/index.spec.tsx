import {PhotoEditor} from '@/components/photo-editor'
import {render, screen} from '@testing-library/react'

describe("PhotoEditor", () => {
  it("renders PhotoEditor", () => {

    render(<PhotoEditor/>)

    expect(screen.getByTestId("photo-editor")).toBeDefined();
  });
});
