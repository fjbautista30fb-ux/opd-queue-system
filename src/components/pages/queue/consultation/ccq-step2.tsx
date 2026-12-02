"use client";
import { ConfirmDialog } from "@/components/alerts/alert-confirmation";
import { NewQueuePreview } from "@/components/card/new-queue-preview";
import PageLoading from "@/components/loading/page-loading";

import { useVitalSignStep2Hook } from "@/hooks/vital-sign/vs-page-hook";
import { motion } from "framer-motion";
import useVSAnimation from "@/hooks/vital-sign/animation";

export default function QueueConsultationStep2() {
  const canvasRef = useVSAnimation();
  const {
    confirmation,
    setConfirmation,
    dialogDetails,
    handleConfirm,
    skipPatient,
    successModalDetails,
    restart,
    loading,
  } = useVitalSignStep2Hook();

  return (
    <>
      <div className="flex flex-col px-8 py-2 md:px-16 md:p-4 space-y-8 bg-background col-span-2 h-full">
        {!loading ? (
          successModalDetails ? (
            <NewQueuePreview
              ticketProps={successModalDetails}
              newPatientFunc={restart}
            />
          ) : (
            <div className="flex flex-col items-center px-8 py-2 w-full md:px-16 md:p-4 space-y-8 bg-background col-span-2">
              <motion.div
                className="w-full max-w-md bg-white rounded-3xl border-2 border-black p-6"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {/* Header */}
                <div className="mb-4">
                  <h3 className="text-2xl md:text-4xl font-bold text-foreground">
                    Vital Signs
                  </h3>
                  <p className="text-muted-foreground">
                    Monitoring patient vitals
                  </p>
                </div>

                {/* Vital Signs Monitor with Waveform */}
                <div className="bg-gray-50 rounded-2xl border border-black p-4 mb-4 h-48 relative overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    className="w-full h-full"
                    style={{ imageRendering: "pixelated" }}
                  />

                  {/* Vital Signs Info */}
                  <div className="absolute top-2 left-2 text-xs text-gray-600">
                    <div className="bg-white/90 rounded px-2 py-1 border border-gray-300">
                      <div className="flex items-center gap-2">
                        <motion.div
                          className="w-2 h-2 bg-primary rounded-full"
                          animate={{ scale: [1, 1.5, 1] }}
                          transition={{
                            duration: 1,
                            repeat: Number.POSITIVE_INFINITY,
                            ease: "easeInOut",
                          }}
                        />
                        <span className="text-black font-medium">
                          Heart Rate
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Loading Status */}
                  <motion.div
                    className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-xs text-black text-center font-medium"
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "easeInOut",
                    }}
                  >
                    Checking vitals...
                  </motion.div>
                </div>

                {/* Progress indicator */}
                <div className="my-3 text-center">
                  <motion.div
                    className="inline-flex items-center text-xs text-gray-600"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{
                      duration: 1.5,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "easeInOut",
                    }}
                  >
                    <motion.div
                      className="w-1 h-1 bg-black rounded-full mr-2"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{
                        duration: 1,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "easeInOut",
                      }}
                    />
                    Examination in progress
                  </motion.div>
                </div>
                {/* Done Button */}
                <motion.button
                  className="w-full mb-2 bg-primary hover:bg-primary/80 text-white font-medium py-3 rounded-2xl border-2 border-primary transition-colors relative overflow-hidden"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConfirm}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "linear",
                    }}
                  />
                  <span className="relative">Done</span>
                </motion.button>
                <motion.button
                  className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground font-medium py-3 rounded-2xl border-2 border-secondary transition-colors relative overflow-hidden"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={skipPatient}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "linear",
                    }}
                  />
                  <span className="relative">Skip Patient</span>
                </motion.button>
              </motion.div>
            </div>
          )
        ) : (
          <PageLoading text="Preparing..." />
        )}

        <ConfirmDialog
          confirmOpen={confirmation}
          confirmType={dialogDetails?.confirmType}
          setConfirmOpen={setConfirmation}
          title={dialogDetails?.title}
          description={dialogDetails?.description}
          confirmButton={dialogDetails?.confirmButton}
          confirmFunc={dialogDetails?.confirmFunc}
        />
      </div>
    </>
  );
}
