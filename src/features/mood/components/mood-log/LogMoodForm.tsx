import { FormContainer } from "@/shared/components/FormContainer";
import CloseIcon from "@/assets/images/icon-close.svg";
import { useState } from "react";
import { MoodFormFirstStep } from "@/features/mood/components/mood-log/MoodFormFirstStep";
import { Button } from "@/shared/components/Button";
import { MoodFormSecondStep } from "@/features/mood/components/mood-log/MoodFormSecondStep";
import { ProgressLine } from "@/features/mood/components/ProgressLine";
import { MoodFormThirdStep } from "@/features/mood/components/mood-log/MoodFormThirdStep";
import { MoodFormFourthStep } from "@/features/mood/components/mood-log/MoodFormFourthStep";
import { FormProvider, useForm } from "react-hook-form";
import type z from "zod";
import { logMoodSchema } from "@/features/mood/schemas/log-mood.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { useLogMoodEntry } from "@/features/mood/hooks/use-log-mood-entry";
import { showToast } from "@/features/toast/lib/toast";
import {
  formatDateToIsoStringWithoutTime,
  getCurrentDate,
} from "@/shared/lib/dates";
import { useQueryClient } from "@tanstack/react-query";
import type { MoodEntry } from "@/features/mood/model/mood.types";

interface Props {
  initialValues?: Partial<MoodEntry>;
  onClose: () => void;
}

export function LogMoodForm({ initialValues, onClose }: Props) {
  const [step, setCurrentStep] = useState<number>(1);

  const methods = useForm<z.infer<typeof logMoodSchema>>({
    resolver: zodResolver(logMoodSchema),
    mode: "onChange",
    defaultValues: {
      day:
        initialValues?.day ??
        formatDateToIsoStringWithoutTime(getCurrentDate()),
      mood: initialValues?.mood,
      feelings: initialValues?.feelings ?? [],
      journalEntry: initialValues?.journalEntry ?? "",
      sleepHours: initialValues?.sleepHours,
    },
  });

  const {
    handleSubmit,
    trigger,
    formState: { errors },
  } = methods;

  const { mutateAsync: logMood, isPending: isLoggingMood } = useLogMoodEntry();
  const queryClient = useQueryClient();

  const stepsMapping: Record<
    number,
    "mood" | "feelings" | "journalEntry" | "sleepHours"
  > = {
    1: "mood",
    2: "feelings",
    3: "journalEntry",
    4: "sleepHours",
  };

  const currentStepError = errors[stepsMapping[step]]?.message;

  async function onSubmit(data: z.infer<typeof logMoodSchema>) {
    try {
      await logMood({
        day: data.day,
        logMoodInput: {
          mood: data.mood,
          feelings: data.feelings,
          journalEntry: data.journalEntry,
          sleepHours: data.sleepHours,
        },
      });

      showToast("success", "Mood logged!");

      queryClient.invalidateQueries({
        queryKey: ["mood-entries"],
      });

      queryClient.invalidateQueries({
        queryKey: ["mood-entries", data.day],
      });

      queryClient.invalidateQueries({
        queryKey: ["mood-averages"],
      });

      onClose();
    } catch {
      showToast("error", "Unable to log your mood. Please try again.");
    }
  }

  return (
    <FormProvider {...methods}>
      <FormContainer
        onSubmit={handleSubmit(onSubmit)}
        className="max-h-screen w-full overflow-y-auto"
      >
        <div className="flex flex-col gap-y-6 md:gap-y-8">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              className="hidden cursor-pointer self-end md:block"
              onClick={onClose}
            >
              <img src={CloseIcon} alt="Close icon" className="h-4 w-4" />
            </button>
            <h3 className="text-preset-3 md:text-preset-2 text-neutral-900">
              Log your mood
            </h3>
          </div>
          <div className="flex items-center gap-x-4">
            <ProgressLine isActive={step >= 1} />
            <ProgressLine isActive={step >= 2} />
            <ProgressLine isActive={step >= 3} />
            <ProgressLine isActive={step >= 4} />
          </div>
          {step === 1 && <MoodFormFirstStep />}
          {step === 2 && <MoodFormSecondStep />}
          {step === 3 && <MoodFormThirdStep />}
          {step === 4 && <MoodFormFourthStep />}
          <div className="flex flex-col gap-y-4">
            {currentStepError && <ErrorMessage text={currentStepError} />}
            {step < 4 && (
              <Button
                type="button"
                onClick={async () => {
                  const isValid = await trigger(stepsMapping[step]);

                  if (!isValid) {
                    return;
                  }
                  setCurrentStep((prevStep) => prevStep + 1);
                }}
              >
                Continue
              </Button>
            )}
            {step === 4 && (
              <Button
                type="submit"
                disabled={isLoggingMood}
                isLoading={isLoggingMood}
              >
                Submit
              </Button>
            )}
          </div>
        </div>
      </FormContainer>
    </FormProvider>
  );
}
