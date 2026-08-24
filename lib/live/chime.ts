import type { Destroyable, MeetingSession } from "amazon-chime-sdk-js";

import type { ChimeJoin } from "@/lib/live/types";

export const TRANSCRIPT_DATA_TOPIC = "live-transcript";

export type TranscriptDataMessage = {
  type: "delta" | "completed";
  itemId: string;
  text?: string;
};

export type LiveMeetingSession = MeetingSession & Destroyable;

let chimeSdkPromise: Promise<typeof import("amazon-chime-sdk-js")> | null = null;

export function preloadChimeSdk() {
  chimeSdkPromise ??= import("amazon-chime-sdk-js");
  return chimeSdkPromise;
}

export async function createMeetingSession(
  join: ChimeJoin,
  name: string,
): Promise<LiveMeetingSession> {
  const {
    ConsoleLogger,
    DefaultDeviceController,
    DefaultMeetingSession,
    LogLevel,
    MeetingSessionConfiguration,
  } = await preloadChimeSdk();
  const { meeting, attendee } = join;
  const placement = meeting.mediaPlacement;
  const configuration = new MeetingSessionConfiguration(
    {
      MeetingId: meeting.meetingId,
      MediaRegion: meeting.mediaRegion,
      MediaPlacement: {
        AudioFallbackUrl: placement.audioFallbackUrl,
        AudioHostUrl: placement.audioHostUrl,
        EventIngestionUrl: placement.eventIngestionUrl,
        ScreenDataUrl: placement.screenDataUrl,
        ScreenSharingUrl: placement.screenSharingUrl,
        ScreenViewingUrl: placement.screenViewingUrl,
        SignalingUrl: placement.signalingUrl,
        TurnControlUrl: placement.turnControlUrl,
      },
    },
    {
      AttendeeId: attendee.attendeeId,
      ExternalUserId: attendee.externalUserId,
      JoinToken: attendee.joinToken,
    },
  );
  const logger = new ConsoleLogger(name, LogLevel.WARN);
  const deviceController = new DefaultDeviceController(logger);
  return new DefaultMeetingSession(configuration, logger, deviceController);
}
