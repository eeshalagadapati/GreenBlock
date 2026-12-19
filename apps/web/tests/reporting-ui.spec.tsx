import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { AttachmentKind, IssueStatus, MAX_IMAGE_SIZE_BYTES } from "@greenblock/shared";
import {
  CategoryIllustration,
  getCategoryVisualTheme,
} from "../src/components/issues/category-illustration";
import {
  IssueLifecycleStepper,
  IssueStatusTimeline,
} from "../src/components/issues/issue-timeline";
import { MediaUploader } from "../src/components/issues/media-uploader";
import { GreenBlockPageShell } from "../src/components/layout/greenblock-shell";
import { ReportSectionTabs } from "../src/components/layout/report-section-tabs";

vi.mock("next/navigation", () => ({
  usePathname: () => "/report",
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: null, isPending: false }),
    signOut: vi.fn(),
  },
}));
import { IssueLocationPicker } from "../src/components/maps/issue-location-picker";
import { validateImageFile } from "../src/lib/media-upload";

vi.mock("maplibre-gl", () => {
  class MockMap {
    addControl = vi.fn();
    on = vi.fn();
    remove = vi.fn();
    flyTo = vi.fn();
    setStyle = vi.fn();
  }
  class MockMarker {
    setLngLat = vi.fn().mockReturnThis();
    addTo = vi.fn().mockReturnThis();
    on = vi.fn();
    remove = vi.fn();
    getLngLat = vi.fn(() => ({ lat: 37.7749, lng: -122.4194 }));
  }
  return {
    Map: MockMap,
    Marker: MockMarker,
    NavigationControl: vi.fn(),
    default: {
      Map: MockMap,
      Marker: MockMarker,
      NavigationControl: vi.fn(),
    },
  };
});

describe("GreenBlock redesigned reporting UI components", () => {
  it("validates allowed image MIME types and 10 MB limit", () => {
    const validFile = new File(["abc"], "dumping.jpg", { type: "image/jpeg" });
    expect(validateImageFile(validFile)).toBeNull();

    const invalidType = new File(["abc"], "notes.pdf", { type: "application/pdf" });
    expect(validateImageFile(invalidType)).toContain("JPEG, PNG, or WebP");

    const emptyFile = new File([], "empty.png", { type: "image/png" });
    expect(validateImageFile(emptyFile)).toContain("empty");

    const oversized = {
      name: "large.webp",
      type: "image/webp",
      size: MAX_IMAGE_SIZE_BYTES + 1,
    } as File;
    expect(validateImageFile(oversized)).toContain("10 MB");
  });

  it("renders Report section sub-tabs (Submit a Report and My Reports)", () => {
    render(<ReportSectionTabs activeTab="submit" />);
    expect(screen.getByRole("link", { name: /Submit a Report/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: /My Reports/i })).toBeTruthy();
  });

  it("preserves exact four-item sidebar navigation (Home, Report, Games, Profile) and supports collapse and mobile drawer", () => {
    render(
      <GreenBlockPageShell title="Report">
        <ReportSectionTabs activeTab="submit" />
      </GreenBlockPageShell>,
    );

    const primaryNav = screen.getByRole("navigation", { name: /Primary navigation/i });
    const links = within(primaryNav).getAllByRole("link");
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      "Home",
      "Report",
      "Games",
      "Profile",
    ]);
    expect(within(primaryNav).queryByRole("link", { name: /My Reports/i })).toBeNull();
    expect(screen.getByRole("heading", { name: "Report", level: 1 })).toBeTruthy();

    const sidebar = screen.getByLabelText("Sidebar");
    expect(sidebar.getAttribute("data-collapsed")).toBe("false");
    expect(sidebar.className).toContain("lg:fixed");
    expect(sidebar.className).toContain("lg:h-screen");

    const mainScroll = screen.getByTestId("main-scroll-container");
    expect(mainScroll.className).toContain("lg:overflow-y-auto");

    fireEvent.click(screen.getByRole("button", { name: /Collapse sidebar/i }));
    expect(sidebar.getAttribute("data-collapsed")).toBe("true");
    expect(window.localStorage.getItem("greenblock.sidebar.collapsed")).toBe("true");
    expect(screen.getAllByRole("tooltip").map((el) => el.textContent)).toEqual([
      "Home",
      "Report",
      "Games",
      "Profile",
    ]);

    fireEvent.click(screen.getByRole("button", { name: /Expand sidebar/i }));
    expect(sidebar.getAttribute("data-collapsed")).toBe("false");
    expect(window.localStorage.getItem("greenblock.sidebar.collapsed")).toBe("false");

    const openDrawerBtn = screen.getByRole("button", { name: /Open navigation menu/i });
    fireEvent.click(openDrawerBtn);
    expect(openDrawerBtn.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /Close navigation menu/i }));
    expect(openDrawerBtn.getAttribute("aria-expanded")).toBe("false");
  });

  it("renders all 6 complaint lifecycle stages and status history timeline", () => {
    render(
      <div>
        <IssueLifecycleStepper currentStatus={IssueStatus.IN_PROGRESS} />
        <IssueStatusTimeline
          history={[
            {
              id: "hist-1",
              fromStatus: null,
              toStatus: IssueStatus.REPORTED,
              note: "Submitted by resident",
              actorName: "Maya Patel",
              actorRole: "RESIDENT",
              createdAt: "2026-12-20T00:00:00.000Z",
            },
          ]}
        />
      </div>,
    );

    expect(screen.getAllByText("Reported").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("In Progress")).toBeTruthy();
    expect(screen.getByText("Resolution Submitted")).toBeTruthy();
    expect(screen.getByText("Submitted by resident")).toBeTruthy();
    expect(screen.getByText("Maya Patel")).toBeTruthy();
  });

  it("renders camera-first MediaUploader without Add More Files button", () => {
    render(<MediaUploader kind={AttachmentKind.EVIDENCE} items={[]} onChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: /Open Camera/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Add More Files/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Choose Files/i })).toBeNull();
  });

  it("renders structured address fields with Not available fallbacks and handles denied GPS gracefully", () => {
    const mockGeolocation = {
      getCurrentPosition: vi.fn((_success, error) => {
        error({ code: 1, PERMISSION_DENIED: 1 });
      }),
    };
    Object.defineProperty(navigator, "geolocation", {
      value: mockGeolocation,
      configurable: true,
    });

    const onConfirmChange = vi.fn();
    render(
      <IssueLocationPicker
        mode="interactive"
        value={{
          latitude: 17.385,
          longitude: 78.4867,
          locationSource: "MANUAL_PIN",
          city: "Hyderabad",
          state: "Telangana",
          country: "India",
          wasManuallyAdjusted: true,
        }}
        confirmed={false}
        onChange={vi.fn()}
        onConfirmChange={onConfirmChange}
      />,
    );

    expect(screen.getByText("Village / Locality")).toBeTruthy();
    expect(screen.getByText("Mandal / Subdistrict / Taluk")).toBeTruthy();
    expect(screen.getByText("Hyderabad")).toBeTruthy();
    expect(screen.getByText("Telangana")).toBeTruthy();
    expect(screen.getAllByText("Not available").length).toBeGreaterThanOrEqual(2);

    expect(screen.getByTestId("issue-location-map").className).toContain("lg:h-[500px]");

    fireEvent.click(screen.getByRole("button", { name: /Retry Location Detection/i }));
    expect(screen.getByRole("status").textContent).toContain("Location access was denied");

    fireEvent.click(screen.getByRole("button", { name: /Confirm Location/i }));
    expect(onConfirmChange).toHaveBeenCalledWith(true);
  });

  it("assigns distinct category colors and renders medium-sized illustrations", () => {
    const dumping = getCategoryVisualTheme("illegal_dumping", "trash-2");
    const water = getCategoryVisualTheme("water_pollution", "droplets");
    expect(dumping.cardBaseClass).not.toBe(water.cardBaseClass);

    const { container } = render(
      <CategoryIllustration slug="water_pollution" iconKey="droplets" />,
    );
    expect(container.querySelector("svg")).toBeTruthy();
  });
});
