import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ArrowRight, Printer, Search } from "lucide-react";
import { Alert, AlertTitle } from "../ui/alert";
import { Badge } from "../ui/badge";
import { QRCodeCanvas } from "qrcode.react";

export interface TicketProps {
  id: number;
  ref_id: string;
  ticketNumber: string;
  serviceName: string;
  date: string;
}

const TicketContent = ({
  ticketNumber,
  ref_id,
  serviceName,
  date,
}: TicketProps) => (
  <div className="bg-white p-1 rounded-lg">
    <div className="text-center mb-4">
      <h2 className="text-2xl font-bold mb-2">Queue Ticket</h2>
      <p className="text-4xl font-bold mb-2">{ticketNumber}</p>
      <p className="text-lg text-muted-foreground">{serviceName}</p>
    </div>
    <div className="mb-2">
      <p className="font-semibold text-center">Date: {date}</p>
    </div>

    <div className="flex flex-col items-center justify-center gap-3">
      <QRCodeCanvas value={ref_id} size={120} />

      <Badge variant="outline" className="text-sm">
        Ref: {ref_id}
      </Badge>
      <p className="text-center text-sm text-muted-foreground">
        Please keep this ticket and wait for your number to be called.
      </p>
    </div>
  </div>
);

export function NewQueuePreview({
  ticketProps,
  newPatientFunc,
  doneBtn = "Serve New Patient",
}: {
  ticketProps: TicketProps;
  newPatientFunc: () => void;
  doneBtn?: string;
}) {
  return (
    <>
      <div className="mt-6 flex flex-col justify-center items-center">
        <Card className="w-full max-w-sm">
          <CardContent>
            {ticketProps ? (
              <TicketContent {...ticketProps} />
            ) : (
              <Alert
                variant="destructive"
                className="bg-destructive/5 border-destructive mt-10"
              >
                <Search />
                <AlertTitle>No available details</AlertTitle>
              </Alert>
            )}
          </CardContent>
          <CardFooter className=""></CardFooter>
        </Card>
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={() => window.print()} size="lg">
            <Printer className="mr-2 h-4 w-4" /> Print Ticket
          </Button>
          <Button variant="outline" size="lg" onClick={newPatientFunc}>
            {doneBtn} <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </>
  );
}
