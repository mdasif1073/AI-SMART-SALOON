# Output fusion module
# fusion/build_output.py

class OutputBuilder:

    def build(
        self,
        customer_data,
        face_data,
        hair_data,
        gender="unknown"
    ):
        """
        Fuse all analysis results into a single comprehensive output.
        """

        output = {
            # Customer identification
            "customer_id": customer_data.get("customer_id", "Unknown"),
            "confidence": customer_data.get("confidence", 0.0),
            "gender": gender,
            
            # Face shape analysis
            "face_shape": face_data.get("face_shape", "unknown"),
            "face_height": face_data.get("face_height", 0.0),
            "face_width": face_data.get("face_width", 0.0),
            "face_ratio": face_data.get("face_ratio", 0.0),
            "jaw_ratio": face_data.get("jaw_ratio", 0.0),
            "cheek_prominence": face_data.get("cheek_prominence", 0.0),
            
            # Hair analysis
            "hair_type": hair_data.get("hair_type", "unknown"),
            "hair_length": hair_data.get("hair_length", "unknown"),
            "hair_color": hair_data.get("hair_color", "unknown"),
            "hair_coverage": hair_data.get("hair_coverage", 0.0),
            "edge_density": hair_data.get("edge_density", 0.0)
        }

        return output