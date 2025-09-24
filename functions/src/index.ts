/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
import * as logger from "firebase-functions/logger";
import { onDocumentCreated } from 'firebase-functions/v2/firestore';

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

/**
 * Listens for new documents in any 'bookings' subcollection and logs a message.
 * This is the foundation for a notification system.
 */
export const onNewBooking = onDocumentCreated('businesses/{businessId}/bookings/{bookingId}', (event) => {
    const snapshot = event.data;
    if (!snapshot) {
        logger.log("No data associated with the event");
        return;
    }
    const data = snapshot.data();
    const businessId = event.params.businessId;
    const clientName = data.clientName || 'Cliente anónimo';
    const bookingDate = data.bookingDate.toDate().toLocaleString('es-MX');

    logger.info(`¡Nueva solicitud de reserva/cita!`);
    logger.info(`- Para el negocio: ${businessId}`);
    logger.info(`- Cliente: ${clientName}`);
    logger.info(`- Fecha solicitada: ${bookingDate}`);

    // TODO: Aquí iría la lógica para enviar una notificación real.
    // Por ejemplo, enviar un correo electrónico al dueño del negocio.
    // const businessOwnerEmail = await getBusinessOwnerEmail(data.businessOwnerId);
    // await sendEmail(businessOwnerEmail, 'Nueva solicitud de reserva', `...`);

    return;
});
