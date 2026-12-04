import { useState } from "react";
import { Button, TextField } from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Address from "../../../components/address/Address";
import { setBusinessInfo } from "../../../redux/agencySignupSlice";

const schema = z.object({
    agencyName: z.string().trim().min(1, "Agency name is required.").max(50, "Agency name cannot exceed 50 characters."),
    agencyPhone: z.string().trim().regex(/^01\d{9}$/, "Enter an 11-digit phone number starting with 01."),
    agencyEmail: z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email address.").max(70)]),
    tradeLicense: z.string().trim().min(1, "Trade license number is required.").max(30, "Trade license number cannot exceed 30 characters."),
    tin: z.string().trim().regex(/^\d{10,15}$/, "TIN must be 10–15 digits."),
    insuranceNumber: z.string().trim().max(20, "Insurance number cannot exceed 20 characters.").optional(),
});

const AgencyBusinessInfo = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const saved = useSelector((state) => state.agency);
    const ownerEmail = useSelector((state) => state.driver.email);

    const [expiry, setExpiry] = useState(saved.tradeLicenseExpiry || "");
    const [address, setAddress] = useState(saved.agencyAddress);
    const [area, setArea] = useState(saved.agencyArea || "");
    const [message, setMessage] = useState("");

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            agencyName: saved.agencyName,
            agencyPhone: saved.agencyPhone,
            agencyEmail: saved.agencyEmail || ownerEmail || "",
            tradeLicense: saved.tradeLicense,
            tin: saved.tin,
            insuranceNumber: saved.insuranceNumber,
        },
    });

    const submitData = (data) => {
        if (!expiry) {
            setMessage("Trade license expiry date is required.");
            return;
        }
        if (!address?.district) {
            setMessage("Select the agency's district and city.");
            return;
        }
        setMessage("");
        dispatch(setBusinessInfo({
            ...data,
            insuranceNumber: data.insuranceNumber || "",
            tradeLicenseExpiry: expiry,
            agencyAddress: address,
            agencyArea: area.trim(),
        }));
        navigate("/sign-up/agency/photo-upload");
    };

    const firstError = Object.values(errors)[0]?.message;

    return (
        <div className="pt-10 md:pt-20 lg:pt-32 flex justify-center items-center">
            <div className="md:border rounded-lg md:shadow-md min-[600px]:w-1/2 xl:w-[700px] h-fit px-5 py-6">
                <h1 className="text-lg md:text-xl lg:text-2xl text-center mb-1 font-bold">Agency Business Information</h1>
                <p className="text-sm text-gray-500 text-center mb-5">
                    An admin checks these details before your agency goes live.
                </p>
                <form className="space-y-4" onSubmit={handleSubmit(submitData)}>
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col xl:flex-row gap-3">
                            <TextField label="Agency name" size="small" fullWidth required {...register("agencyName")} />
                            <TextField label="Agency phone" size="small" fullWidth required {...register("agencyPhone")} />
                        </div>
                        <TextField label="Agency email" type="email" size="small" fullWidth helperText="Defaults to your sign-in email" {...register("agencyEmail")} />
                        <div className="flex flex-col xl:flex-row gap-3">
                            <TextField label="Trade license number" size="small" fullWidth required {...register("tradeLicense")} />
                            <LocalizationProvider dateAdapter={AdapterMoment}>
                                <DatePicker
                                    label="Trade license expiry"
                                    minDate={moment().add(1, "day")}
                                    defaultValue={expiry ? moment(expiry) : null}
                                    onChange={(v) => setExpiry(v ? v.format("YYYY-MM-DD") : "")}
                                    slotProps={{ textField: { size: "small", fullWidth: true, required: true } }}
                                />
                            </LocalizationProvider>
                        </div>
                        <div className="flex flex-col xl:flex-row gap-3">
                            <TextField label="TIN" size="small" fullWidth required {...register("tin")} />
                            <TextField label="Insurance number (optional)" size="small" fullWidth {...register("insuranceNumber")} />
                        </div>
                        <div>
                            <h3 className="text-lg">Business address</h3>
                            <Address getAddress={setAddress} />
                            <TextField
                                label="Enter area/street/village"
                                size="small"
                                fullWidth
                                required
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                style={{ marginTop: "16px" }}
                            />
                        </div>
                        {(message || firstError) && <p className="text-red-500 text-sm">{message || firstError}</p>}
                    </div>
                    <div className="flex justify-center items-center">
                        <Button variant="contained" type="submit" sx={{ background: "#F58300" }}>Next</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AgencyBusinessInfo;
