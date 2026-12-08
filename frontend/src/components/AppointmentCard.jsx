const badgeColours = {
  booked: "blue",
  "checked-in": "teal",
  "in-consultation": "orange",
  completed: "green",
  cancelled: "grey"
};

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
}) {
  const formattedDate = new Date(date).toLocaleDateString("en-GB");

  return (
    <article className="appointment-card">
      <h3>{appointmentNo}</h3>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formattedDate}</p>
      <p>Time: {timeSlot}</p>
      <p>Visit: {visitType}</p>
      {visitType === "video" && <span className="video-tag">VIDEO</span>}
      <p>Status: <span className={`badge ${badgeColours[status]}`}>{status}</span></p>
      <p>Fee: ₹{fee}</p>
      {status === "booked" && (
        <button onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </article>
  );
}
