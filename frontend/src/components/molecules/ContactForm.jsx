import { useState } from "react";
import { Button } from "../atoms/Button";
import { apiRequest } from "../../services/api";

const ContactForm = () => {
  const [enviando, setEnviando] = useState(false);
  const [mensajeEstado, setMensajeEstado] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (enviando) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setEnviando(true);
    setMensajeEstado("");
    setError("");

    try {
      await apiRequest("/mensajes-contacto", {
        method: "POST",
        auth: false,
        body: {
          nombre: formData.get("fullName"),
          correo: formData.get("email"),
          asunto: formData.get("subject"),
          mensaje: formData.get("message"),
          estado: "PENDIENTE",
        },
      });
      form.reset();
      setMensajeEstado("Gracias por contactarnos. Recibimos tu mensaje.");
    } catch (requestError) {
      setError(`No se pudo enviar el mensaje: ${requestError.message}`);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="message">
      <h3>Send Us a Message</h3>
      <p>------</p>

      <form onSubmit={handleSubmit}>
        <div className="name-mail">
          <div id="name">
            <label htmlFor="fullName">Full Name</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              placeholder="Your name"
              required
            />
          </div>

          <div id="email">
            <label htmlFor="emailAddress">Email Address</label>
            <input
              type="email"
              id="emailAddress"
              name="email"
              placeholder="your@email.com"
              required
            />
          </div>
        </div>

        <div className="comment">
          <div className="msg">
            <label htmlFor="subject">Subject</label>
          </div>

          <input
            type="text"
            id="subject"
            name="subject"
            placeholder="Write your subject"
            required
          />

          <div className="msg">
            <label htmlFor="message">Message</label>
          </div>

          <textarea
            id="message"
            name="message"
            placeholder="How can we help you?"
            rows="5"
            required
          />

          {mensajeEstado && <p role="status">{mensajeEstado}</p>}
          {error && <p role="alert">{error}</p>}
          <Button variant="primary" type="submit" disabled={enviando}>
            {enviando ? "Enviando…" : "Enviar un mensaje"}
          </Button>
        </div>
      </form>
    </section>
  );
};

export default ContactForm;
