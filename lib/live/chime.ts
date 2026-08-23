import {
  ConsoleLogger,
  DefaultDeviceController,
  DefaultMeetingSession,
  LogLevel,
  MeetingSessionConfiguration,
} from "amazon-chime-sdk-js";

import type { ChimeJoin } from "@/lib/live/types";

export const TRANSCRIPT_DATA_TOPIC = "live-transcript";

export type TranscriptDataMessage = {
  type: "delta" | "completed";
  itemId: string;
  text?: string;
};

export function createMeetingSession(join: ChimeJoin, name: string) {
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
