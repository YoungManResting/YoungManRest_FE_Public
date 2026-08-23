export type LiveSession = {
  sessionName: string;
  presenterName: string;
  sessionSlug: string;
};

export type ChimeJoin = {
  meeting: {
    meetingId: string;
    mediaRegion: string;
    mediaPlacement: {
      audioFallbackUrl: string;
      audioHostUrl: string;
      eventIngestionUrl: string;
      screenDataUrl: string;
      screenSharingUrl: string;
      screenViewingUrl: string;
      signalingUrl: string;
      turnControlUrl: string;
    };
  };
  attendee: {
    attendeeId: string;
    externalUserId: string;
    joinToken: string;
  };
};

export type LiveSessionStart = LiveSession & {
  chime: ChimeJoin;
};
