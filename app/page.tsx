import { Invitation } from "@/components/Invitation";
import { invitation } from "@/lib/invitation";

export default function Page() {
  return (
    <>
      <div className="backdrop" aria-hidden="true" style={{ backgroundImage: `url(${invitation.coupleArt})` }} />
      <div className="column">
        <Invitation />
      </div>
    </>
  );
}
