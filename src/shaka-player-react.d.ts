declare module 'shaka-player-react' {
  import * as React from 'react';
  
  export interface ShakaPlayerProps {
    src?: string;
    autoPlay?: boolean;
    muted?: boolean;
    className?: string;
  }

  const ShakaPlayer: React.ForwardRefExoticComponent<
    ShakaPlayerProps & React.RefAttributes<any>
  >;

  export default ShakaPlayer;
}
