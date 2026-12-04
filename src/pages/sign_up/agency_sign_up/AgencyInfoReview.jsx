import { useState } from "react";
import PropTypes from "prop-types";
import { Button } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useAuth from "../../../hooks/useAuth";
import useAxiosPublic from "../../../hooks/useAxiosPublic";
import { resetAgencySignup } from "../../../redux/agencySignupSlice";
import { resetSignup } from "../../../redux/driverSignupSlice";

const formatAddress = (address, area) =>
    [area, address?.area, address?.upazilla, address?.district].filter(Boolean).join(", ") || "—";

const Row = ({ label, value }) => (
    <div className="flex justify-between gap-4 py-1.5 border-b border-gray-100 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium text-right break-all">{value || "—"}</span>
    </div>
);

Row.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.node };

const AgencyInfoReview = () => {
    const owner = useSelector((state) => state.driver);
    const agency = useSelector((state) => state.agency);
    const { user, createServerSession } = useAuth();
    const axiosPublic = useAxiosPublic();
    const queryClient = useQueryClient();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);

    const missingOwner = !owner.name || !owner.phone || !owner.nid || !owner.birthdate;
    const missingAgency = !agency.agencyName || !agency.tradeLicense || !agency.tin;

    if (missingOwner || missingAgency) {
        return (
            <div className="pt-32 text-center space-y-3">
                <p>Some sign-up details are missing.</p>
                <Link
                    to={missingOwner ? "/sign-up/agency/personal-info" : "/sign-up/agency/business-info"}
                    className="text-[#F58300] underline"
                >
                    Go back and complete them
                </Link>
            </div>
        );
    }

    const submit = async () => {
        if (!user) {
            toast.error("Your session has ended. Please sign in again.");
            return;
        }
        setSubmitting(true);
        try {
            // Fresh token so the server sees the just-verified email
            const idToken = await user.getIdToken(true);
            const { data } = await axiosPublic.post("agencyRoutes/createAgency", {
                idToken,
                owner: {
                    name: owner.name,
                    phone: owner.phone,
                    gender: owner.gender,
                    nid: String(owner.nid),
                    birthdate: owner.birthdate,
                    address: owner.address,
                    area: owner.area,
                    profilePicture: owner.profilePicture,
                },
                agency: {
                    agencyName: agency.agencyName,
                    agencyPhone: agency.agencyPhone,
                    agencyEmail: agency.agencyEmail,
                    tradeLicense: agency.tradeLicense,
                    tradeLicenseExpiry: agency.tradeLicenseExpiry,
                    tin: agency.tin,
                    insuranceNumber: agency.insuranceNumber,
                    agencyAddress: agency.agencyAddress,
                    agencyArea: agency.agencyArea,
                },
            });

            await createServerSession(user).catch(() => {});
            // The cached role was fetched before the account existed
            await queryClient.invalidateQueries({ queryKey: [user.email, "userInfo"] });
            dispatch(resetAgencySignup());
            dispatch(resetSignup());
            toast.success(data.message, { duration: 6000 });
            navigate("/dashboard/agency", { replace: true });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Could not register the agency. Please try again.");
            setSubmitting(false);
        }
    };

    return (
        <div className="pt-10 md:pt-20 flex justify-center items-center">
            <div className="md:border rounded-lg md:shadow-md min-[600px]:w-1/2 xl:w-[640px] px-5 py-6 space-y-6">
                <h1 className="text-2xl md:text-3xl text-center font-bold">Review Agency Registration</h1>

                <div className="flex justify-center">
                    {owner.profilePicture && (
                        <img src={owner.profilePicture} alt="Owner" className="w-28 h-28 rounded-full object-cover" />
                    )}
                </div>

                <section>
                    <h2 className="font-semibold mb-1">Owner</h2>
                    <Row label="Name" value={owner.name} />
                    <Row label="Email" value={owner.email || user?.email} />
                    <Row label="Phone" value={owner.phone} />
                    <Row label="Gender" value={owner.gender} />
                    <Row label="NID" value={String(owner.nid)} />
                    <Row label="Date of birth" value={owner.birthdate} />
                    <Row label="Address" value={formatAddress(owner.address, owner.area)} />
                </section>

                <section>
                    <h2 className="font-semibold mb-1">Agency</h2>
                    <Row label="Name" value={agency.agencyName} />
                    <Row label="Phone" value={agency.agencyPhone} />
                    <Row label="Email" value={agency.agencyEmail || owner.email} />
                    <Row label="Trade license" value={agency.tradeLicense} />
                    <Row label="License expiry" value={agency.tradeLicenseExpiry} />
                    <Row label="TIN" value={agency.tin} />
                    <Row label="Insurance number" value={agency.insuranceNumber} />
                    <Row label="Address" value={formatAddress(agency.agencyAddress, agency.agencyArea)} />
                </section>

                <p className="text-sm text-gray-500 text-center">
                    After you submit, an admin reviews your documents. Your agency appears to customers once it is approved.
                </p>

                <div className="flex justify-center gap-3">
                    <Button variant="outlined" onClick={() => navigate("/sign-up/agency/business-info")} disabled={submitting}>
                        Edit business info
                    </Button>
                    <Button variant="contained" onClick={submit} disabled={submitting} sx={{ background: "#F58300" }}>
                        {submitting ? "Submitting…" : "Submit for approval"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default AgencyInfoReview;
